// Generic table repository + pharmacy stock triggers.
// Phase B IPC wraps these; queries mirror Supabase semantics including
// nested FK lookups (`select`), date-range filters (`gt`/`lt`),
// and transactional bulk inserts (`insertMany`).
const { getDb, uuid } = require("./index.cjs");

const ALLOWED_TABLES = new Set([
  "app_branding","patients","prescriptions","repertory_entries",
  "suppliers","customers","medicines","medicine_batches",
  "purchases","purchase_items","purchase_returns","purchase_return_items",
  "sales","sale_items","sales_returns","sales_return_items",
  "transactions","stock_adjustments","user_roles","users",
  "migration_state","migration_runs",
]);
function assertTable(t) { if (!ALLOWED_TABLES.has(t)) throw new Error(`Unknown table: ${t}`); }

const COL_RE = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
function safeCol(c) { if (!COL_RE.test(c)) throw new Error(`Bad column: ${c}`); return c; }

// Foreign-key column convention: `<related-table-singular>_id`. The map keeps
// SQLite-side nested lookups in sync with the Supabase relationship names that
// the UI already uses (e.g. `sales.customers(name)`).
const FK_MAP = {
  customers: "customer_id",
  patients: "patient_id",
  suppliers: "supplier_id",
  medicines: "medicine_id",
  medicine_batches: "batch_id",
};

function buildWhere(filter = {}, gte = {}, lte = {}, gt = {}, lt = {}, search) {
  const parts = []; const params = [];
  for (const [k, v] of Object.entries(filter)) {
    if (v === null) { parts.push(`${safeCol(k)} IS NULL`); continue; }
    parts.push(`${safeCol(k)} = ?`); params.push(v);
  }
  for (const [k, v] of Object.entries(gte)) { parts.push(`${safeCol(k)} >= ?`); params.push(v); }
  for (const [k, v] of Object.entries(lte)) { parts.push(`${safeCol(k)} <= ?`); params.push(v); }
  for (const [k, v] of Object.entries(gt))  { parts.push(`${safeCol(k)} > ?`);  params.push(v); }
  for (const [k, v] of Object.entries(lt))  { parts.push(`${safeCol(k)} < ?`);  params.push(v); }
  if (search && search.value && Array.isArray(search.columns) && search.columns.length) {
    const ors = search.columns.map((c) => `${safeCol(c)} LIKE ?`).join(" OR ");
    parts.push(`(${ors})`);
    const needle = `%${String(search.value)}%`;
    for (let i = 0; i < search.columns.length; i++) params.push(needle);
  }
  return { sql: parts.length ? " WHERE " + parts.join(" AND ") : "", params };
}

// JSON-encoded columns (stored as TEXT in SQLite, but client-side code
// expects parsed arrays/objects to match Supabase jsonb semantics).
const JSON_COLS = {
  prescriptions: ["symptoms", "remedies"],
  repertory_entries: ["remedies", "grade_json"],
  app_branding: ["settings_json"],
};
function hydrate(table, row) {
  if (!row) return row;
  const cols = JSON_COLS[table];
  if (!cols) return row;
  for (const c of cols) {
    const v = row[c];
    if (typeof v === "string" && v.length) {
      try { row[c] = JSON.parse(v); } catch { /* leave as-is */ }
    }
  }
  return row;
}

// `select` shape mirrors Supabase relationship strings:
//   { customers: "name" }                     → row.customers = { name }
//   { customers: ["name","phone"] }           → row.customers = { name, phone }
//   { medicine_batches: { cols: ["batch_no"], medicines: "name" } }
//     → row.medicine_batches = { batch_no, medicines: { name } }
function parseSpec(spec) {
  if (typeof spec === "string") {
    const cols = spec.split(",").map((s) => s.trim()).filter(Boolean);
    return { cols, nested: null };
  }
  if (Array.isArray(spec)) return { cols: spec.filter(Boolean), nested: null };
  if (spec && typeof spec === "object") {
    const colsRaw = spec.cols;
    const cols = Array.isArray(colsRaw)
      ? colsRaw
      : (typeof colsRaw === "string" ? colsRaw.split(",").map((s) => s.trim()).filter(Boolean) : []);
    const nested = {};
    let hasNested = false;
    for (const [k, v] of Object.entries(spec)) {
      if (k === "cols") continue;
      nested[k] = v; hasNested = true;
    }
    return { cols, nested: hasNested ? nested : null };
  }
  return { cols: [], nested: null };
}
function applySelect(rows, select) {
  if (!select || !rows.length) return rows;
  const db = getDb();
  for (const [relTable, spec] of Object.entries(select)) {
    if (!ALLOWED_TABLES.has(relTable)) continue;
    const fk = FK_MAP[relTable];
    if (!fk) continue;
    const { cols, nested } = parseSpec(spec);
    // Nested joins read FK columns on the fetched row; make sure they're in
    // the projection even if the caller didn't ask for them. Helper columns
    // are stripped from each row before returning.
    const helperCols = [];
    if (cols.length && nested) {
      if (!cols.includes("id")) helperCols.push("id");
      for (const nestedRel of Object.keys(nested)) {
        const nfk = FK_MAP[nestedRel];
        if (nfk && !cols.includes(nfk) && !helperCols.includes(nfk)) helperCols.push(nfk);
      }
    }
    const colList = cols.length ? [...cols, ...helperCols].map(safeCol).join(",") : "*";
    const stmt = db.prepare(`SELECT ${colList} FROM ${relTable} WHERE id = ?`);
    const cache = new Map();
    const fetched = [];
    for (const row of rows) {
      const id = row[fk];
      if (!id) { row[relTable] = null; continue; }
      let r = cache.get(id);
      if (r === undefined) { r = stmt.get(id) || null; cache.set(id, r); }
      row[relTable] = r ? { ...r } : null;
      if (row[relTable]) fetched.push(row[relTable]);
    }
    if (nested && fetched.length) {
      applySelect(fetched, nested);
      if (helperCols.length) for (const r of fetched) for (const hc of helperCols) delete r[hc];
    }
  }
  return rows;
}


function list(table, { filter = {}, gte = {}, lte = {}, gt = {}, lt = {}, search, orderBy, limit, offset, select } = {}) {
  assertTable(table);
  const w = buildWhere(filter, gte, lte, gt, lt, search);
  const order = orderBy ? ` ORDER BY ${safeCol(orderBy.col)} ${orderBy.dir === "desc" ? "DESC" : "ASC"}` : "";
  const lim = limit ? ` LIMIT ${Number(limit)}` : "";
  const off = offset ? ` OFFSET ${Number(offset)}` : "";
  const rows = getDb().prepare(`SELECT * FROM ${table}${w.sql}${order}${lim}${off}`).all(...w.params)
    .map((r) => hydrate(table, r));
  return applySelect(rows, select);
}
function count(table, { filter = {}, gte = {}, lte = {}, gt = {}, lt = {}, search } = {}) {
  assertTable(table);
  const w = buildWhere(filter, gte, lte, gt, lt, search);
  const row = getDb().prepare(`SELECT COUNT(*) AS n FROM ${table}${w.sql}`).get(...w.params);
  return Number(row?.n ?? 0);
}
function get(table, id, select) {
  assertTable(table);
  const row = hydrate(table, getDb().prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id));
  if (!row) return row;
  if (select) applySelect([row], select);
  return row;
}
function insert(table, row) {
  assertTable(table);
  const r = { id: row.id || uuid(), ...row };
  const cols = Object.keys(r);
  const placeholders = cols.map(() => "?").join(",");
  getDb().prepare(`INSERT INTO ${table}(${cols.join(",")}) VALUES (${placeholders})`)
    .run(...cols.map((c) => normalize(r[c])));
  applyStockSideEffect(table, r, +1);
  return get(table, r.id);
}
// Atomic bulk insert — mirrors Supabase's `.insert(array)` semantics.
// Single transaction → either all rows commit or none. Stock side-effects fire
// per row inside the same txn so partial stock drift can't happen on failure.
function insertMany(table, rows) {
  assertTable(table);
  if (!Array.isArray(rows) || !rows.length) return [];
  const db = getDb();
  const inserted = [];
  const txn = db.transaction((items) => {
    for (const raw of items) {
      const r = { id: raw.id || uuid(), ...raw };
      const cols = Object.keys(r);
      const placeholders = cols.map(() => "?").join(",");
      db.prepare(`INSERT INTO ${table}(${cols.join(",")}) VALUES (${placeholders})`)
        .run(...cols.map((c) => normalize(r[c])));
      applyStockSideEffect(table, r, +1);
      inserted.push(get(table, r.id));
    }
  });
  txn(rows);
  return inserted;
}
function update(table, id, patch) {
  assertTable(table);
  const cols = Object.keys(patch);
  if (!cols.length) return get(table, id);
  const set = cols.map((c) => `${c} = ?`).join(",");
  getDb().prepare(`UPDATE ${table} SET ${set}, updated_at = datetime('now') WHERE id = ?`)
    .run(...cols.map((c) => normalize(patch[c])), id);
  return get(table, id);
}
function remove(table, id) {
  assertTable(table);
  const row = get(table, id);
  if (row) applyStockSideEffect(table, row, -1);
  getDb().prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
  return { ok: true };
}
function removeWhere(table, filter = {}) {
  assertTable(table);
  const w = buildWhere(filter, {}, {}, {}, {}, undefined);
  const stmt = getDb().prepare(`DELETE FROM ${table}${w.sql}`);
  const info = stmt.run(...w.params);
  return { ok: true, count: info.changes };
}
function rawQuery(sql, params = []) {
  // Read-only escape hatch for reports. Refuse writes.
  if (!/^\s*select/i.test(sql)) throw new Error("rawQuery is SELECT-only");
  return getDb().prepare(sql).all(...params);
}

function normalize(v) {
  if (v === undefined) return null;
  if (v && typeof v === "object" && !(v instanceof Date)) return JSON.stringify(v);
  return v;
}

// Mirrors the Supabase trigger behaviour (apply_stock_delta + auto-transactions).
function applyStockSideEffect(table, row, sign) {
  const db = getDb();
  const delta = () => db.prepare("UPDATE medicine_batches SET stock = stock + ?, updated_at = datetime('now') WHERE id = ?");
  if (table === "purchase_items")             delta().run(sign * Number(row.qty), row.batch_id);
  else if (table === "sale_items")            delta().run(-sign * Number(row.qty), row.batch_id);
  else if (table === "purchase_return_items") delta().run(-sign * Number(row.qty), row.batch_id);
  else if (table === "sales_return_items")    delta().run(sign * Number(row.qty), row.batch_id);
  else if (table === "stock_adjustments")     delta().run(sign * Number(row.delta), row.batch_id);
  else if (table === "purchases" && sign > 0 && Number(row.paid) > 0) {
    db.prepare(`INSERT INTO transactions(id,user_id,txn_type,category,amount,txn_date,note,ref_table,ref_id)
                VALUES (?,?,?,?,?,?,?,?,?)`).run(
      uuid(), row.user_id, "purchase_payment", "ক্রয়", Number(row.paid),
      row.purchase_date || new Date().toISOString().slice(0, 10),
      row.invoice_no ? `ইনভয়েস ${row.invoice_no}` : "", "purchases", row.id);
  } else if (table === "sales" && sign > 0 && Number(row.paid) > 0) {
    db.prepare(`INSERT INTO transactions(id,user_id,txn_type,category,amount,txn_date,note,ref_table,ref_id)
                VALUES (?,?,?,?,?,?,?,?,?)`).run(
      uuid(), row.user_id, "sale_receipt", "বিক্রয়", Number(row.paid),
      row.sale_date || new Date().toISOString().slice(0, 10),
      row.invoice_no ? `ইনভয়েস ${row.invoice_no}` : "", "sales", row.id);
  }
}

module.exports = { list, get, insert, insertMany, update, remove, removeWhere, rawQuery, count, ALLOWED_TABLES };
