// MS Access (.accdb / .mdb) migration engine for বিসমিল্লাহ হোমিও ফার্মেসী.
//
// Architecture:
//   - Uses node-adodb (ADO via cscript) on Windows. On other OSes the wizard
//     surfaces a clear "Windows-only reader" message; UCanAccess fallback can
//     be wired later through a Java sidecar.
//   - Lists tables + row counts on demand for the wizard preview step.
//   - importAll() walks a user-confirmed mapping plan and inserts rows into
//     the SQLite data-adapter tables INSIDE A SINGLE TRANSACTION per source
//     table. Failure rolls that table back; already-committed tables stay.
//   - Every inserted source row is recorded in `migration_state` so a rerun
//     resumes (skip-duplicate) after a crash. legacy_reg_id is preserved.
//
// Renderer integration: see electron/ipc.cjs (access:* channels).
const fs = require("fs");
const path = require("path");
const { getDb, uuid } = require("./index.cjs");

let ADODB = null;
try { ADODB = require("node-adodb"); } catch (e) { /* surfaced lazily */ }

function ensureAdodb() {
  if (process.platform !== "win32") {
    throw new Error("MS Access import requires Windows (ADO/ACE OLEDB driver). Detected platform: " + process.platform);
  }
  if (!ADODB) throw new Error("node-adodb not installed. Run: npm install node-adodb");
}

function openConnection(filePath) {
  ensureAdodb();
  if (!fs.existsSync(filePath)) throw new Error("Access file not found: " + filePath);
  const ext = path.extname(filePath).toLowerCase();
  if (ext !== ".accdb" && ext !== ".mdb") throw new Error("Expected .accdb or .mdb, got: " + ext);
  // ACE.OLEDB.12.0 handles both accdb and mdb on modern Windows.
  const connStr = `Provider=Microsoft.ACE.OLEDB.12.0;Data Source=${filePath};Persist Security Info=False;`;
  return ADODB.open(connStr);
}

// adSchemaTables = 20. Filters to user tables only (excludes MSys*).
async function listTables(filePath) {
  const conn = openConnection(filePath);
  const rows = await conn.schema(20);
  return rows
    .filter((r) => r.TABLE_TYPE === "TABLE" && !String(r.TABLE_NAME).startsWith("MSys"))
    .map((r) => r.TABLE_NAME);
}

async function tableRowCount(filePath, tableName) {
  const conn = openConnection(filePath);
  const safe = String(tableName).replace(/[\]\[]/g, "");
  const [row] = await conn.query(`SELECT COUNT(*) AS n FROM [${safe}]`);
  return Number(row?.n ?? 0);
}

async function fetchRows(filePath, tableName) {
  const conn = openConnection(filePath);
  const safe = String(tableName).replace(/[\]\[]/g, "");
  return conn.query(`SELECT * FROM [${safe}]`);
}

// Preview helper for the wizard: returns table names + counts + first columns.
async function preview(filePath) {
  const tables = await listTables(filePath);
  const out = [];
  for (const t of tables) {
    let count = 0; let columns = [];
    try {
      count = await tableRowCount(filePath, t);
      if (count > 0) {
        const conn = openConnection(filePath);
        const safe = String(t).replace(/[\]\[]/g, "");
        const sample = await conn.query(`SELECT TOP 1 * FROM [${safe}]`);
        columns = sample[0] ? Object.keys(sample[0]) : [];
      }
    } catch (e) { /* keep entry, mark count -1 */ count = -1; }
    out.push({ table: t, rowCount: count, columns });
  }
  return out;
}

// ---------------- field mapping ----------------
// Case-insensitive lookup; first hit wins. Lets the importer cope with the
// variety of Bengali clinic Access schemas in the wild (Reg_ID/RegID/PatientID,
// Name/PatientName/Patient_Name, etc.).
function pick(row, names) {
  if (!row) return undefined;
  const lower = {};
  for (const k of Object.keys(row)) lower[k.toLowerCase()] = row[k];
  for (const n of names) {
    const v = lower[n.toLowerCase()];
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return undefined;
}
function pickStr(row, names)  { const v = pick(row, names); return v == null ? null : String(v).trim(); }
function pickNum(row, names)  { const v = pick(row, names); if (v == null || v === "") return null; const n = Number(v); return Number.isFinite(n) ? n : null; }
function pickInt(row, names)  { const n = pickNum(row, names); return n == null ? null : Math.trunc(n); }
function pickDate(row, names) {
  const v = pick(row, names);
  if (!v) return null;
  const d = new Date(v);
  if (isNaN(d.getTime())) return null;
  return d.toISOString();
}

// Mapping plan: which Access table feeds which SQLite target. The wizard UI
// presents these defaults; users can override before running. Keys mirror the
// target table on the SQLite/data-adapter side.
const DEFAULT_PLAN = {
  patients: { sourceCandidates: ["Patients","tblPatients","Patient","patient_master","RogiList"] },
  prescriptions: { sourceCandidates: ["Prescriptions","tblPrescriptions","Prescription","Rx","RxMaster"] },
  medicines: { sourceCandidates: ["Medicines","tblMedicines","Medicine","Items","Stock","Products"] },
  medicine_batches: { sourceCandidates: ["Batches","MedicineBatches","Stock","StockBatch","StockMaster"] },
  transactions: { sourceCandidates: ["Payments","Transactions","Accounts","tblPayments","CashBook"] },
};

// Per-target row transformer. Returns { id, sourceId, row } where row is the
// SQLite-shape patch and sourceId is the legacy id for resume tracking.
function transform(target, row, ctx) {
  switch (target) {
    case "patients": {
      const legacy = pickStr(row, ["Reg_ID","RegID","RegisterID","PatientID","Patient_ID","ID","SerialNo","Sl","Sl_No"]);
      const name = pickStr(row, ["Name","PatientName","Patient_Name","RogiName","Rogi_Name","FullName"]) || "Unknown";
      return {
        sourceId: legacy || `_row_${ctx.idx}`,
        row: {
          id: uuid(),
          user_id: ctx.userId,
          name,
          age:        pickInt(row, ["Age","Bayash","Boyos","PatientAge"]),
          gender:     pickStr(row, ["Gender","Sex","Ling","Linga"]),
          phone:      pickStr(row, ["Phone","Mobile","Mob","Contact","Cell"]),
          address:    pickStr(row, ["Address","Thikana","Add","Vill","Village"]),
          occupation: pickStr(row, ["Occupation","Job","Pesha"]),
          marital:    pickStr(row, ["Marital","MaritalStatus","Status"]),
          history:    pickStr(row, ["History","MedicalHistory","Itihas"]),
          notes:      pickStr(row, ["Notes","Note","Remark","Remarks","Mantabbo"]),
          created_at: pickDate(row, ["CreatedAt","Created","RegDate","Date"]) || new Date().toISOString(),
          legacy_reg_id: legacy,
        },
      };
    }
    case "medicines": {
      const legacy = pickStr(row, ["MedID","MedicineID","ItemCode","ItemID","Code","ID"]);
      const name = pickStr(row, ["Name","MedicineName","ItemName","Medicine"]) || "Unknown";
      return {
        sourceId: legacy || `_row_${ctx.idx}`,
        row: {
          id: uuid(), user_id: ctx.userId, name,
          generic_name: pickStr(row, ["Generic","GenericName","Composition"]),
          company:      pickStr(row, ["Company","Manufacturer","Brand"]),
          unit:         pickStr(row, ["Unit","UOM","Measure"]),
          category:     pickStr(row, ["Category","Group","Type"]),
          low_stock_threshold: pickNum(row, ["LowStock","Threshold","MinStock"]) ?? 0,
          note:         pickStr(row, ["Note","Notes","Remarks"]),
          legacy_reg_id: legacy,
        },
      };
    }
    case "medicine_batches": {
      const legacy = pickStr(row, ["BatchID","StockID","ID"]);
      const medLegacy = pickStr(row, ["MedID","MedicineID","ItemCode","ItemID"]);
      const medicineId = medLegacy ? ctx.medicineIdByLegacy.get(medLegacy) : null;
      if (!medicineId) return { skip: "medicine not found for batch", sourceId: legacy || `_row_${ctx.idx}` };
      return {
        sourceId: legacy || `_row_${ctx.idx}`,
        row: {
          id: uuid(), user_id: ctx.userId, medicine_id: medicineId,
          batch_no:       pickStr(row, ["Batch","BatchNo","Batch_No","LotNo"]),
          expiry_date:    pickDate(row, ["Expiry","ExpiryDate","Exp","ExpDate"]),
          purchase_price: pickNum(row, ["PurchasePrice","CostPrice","BuyPrice","Cost"]) ?? 0,
          selling_price:  pickNum(row, ["SellingPrice","SalePrice","MRP","Price"]) ?? 0,
          stock:          pickNum(row, ["Stock","Qty","Quantity","Balance"]) ?? 0,
        },
      };
    }
    case "prescriptions": {
      const legacy = pickStr(row, ["RxID","PrescriptionID","ID","Sl"]);
      const patLegacy = pickStr(row, ["Reg_ID","RegID","PatientID","Patient_ID"]);
      const patientId = patLegacy ? ctx.patientIdByLegacy.get(patLegacy) : null;
      const symptomsText = pickStr(row, ["Symptoms","Complaints","Lokkhon","Problem"]);
      const remedyText   = pickStr(row, ["Remedy","Medicine","Oushod","Rx","Treatment"]);
      return {
        sourceId: legacy || `_row_${ctx.idx}`,
        row: {
          id: uuid(), user_id: ctx.userId, patient_id: patientId,
          symptoms: symptomsText ? [{ symptom: symptomsText, category: "imported" }] : null,
          remedies: remedyText   ? [{ name: remedyText, score: 0, hits: 0,
                                      potency: pickStr(row, ["Potency","Shokti"]) || "",
                                      dosage:  pickStr(row, ["Dosage","Sebon"]) || "" }] : null,
          potency: pickStr(row, ["Potency","Shokti"]),
          dosage:  pickStr(row, ["Dosage","Sebon"]),
          notes:   pickStr(row, ["Notes","Advice","Poramorsho","Remark"]),
          created_at: pickDate(row, ["Date","RxDate","CreatedAt"]) || new Date().toISOString(),
          legacy_reg_id: legacy,
        },
      };
    }
    case "transactions": {
      const legacy = pickStr(row, ["PaymentID","TxnID","ID","VoucherNo"]);
      const amount = pickNum(row, ["Amount","Taka","Cash","Paid","Total"]) ?? 0;
      const kindRaw = (pickStr(row, ["Type","TxnType","Mode"]) || "").toLowerCase();
      const txnType = kindRaw.includes("exp") ? "expense"
                    : kindRaw.includes("pur") ? "purchase_payment"
                    : kindRaw.includes("sale") ? "sale_receipt"
                    : "income";
      return {
        sourceId: legacy || `_row_${ctx.idx}`,
        row: {
          id: uuid(), user_id: ctx.userId,
          txn_type: txnType,
          category: pickStr(row, ["Category","Head","Khat"]) || "imported",
          amount,
          txn_date: (pickDate(row, ["Date","TxnDate","PaymentDate"]) || new Date().toISOString()).slice(0, 10),
          note: pickStr(row, ["Note","Remark","Description","Narration"]),
        },
      };
    }
    default: return null;
  }
}

// ---------------- importAll ----------------
// `plan`: { targetTable: { source: "AccessTableName", enabled: bool } }
// `onProgress(evt)` is called as: { phase, target, processed, total, message }
async function importAll({ filePath, plan, userId = "local-admin", onProgress = () => {} }) {
  ensureAdodb();
  const db = getDb();
  const runId = uuid();
  const log = [];
  const logLine = (m) => { log.push(`[${new Date().toISOString()}] ${m}`); onProgress({ phase: "log", message: m }); };
  const report = {
    runId, sourceFile: filePath, startedAt: new Date().toISOString(),
    targets: {},
  };

  db.prepare(`INSERT INTO migration_runs(id,source_file,status) VALUES (?,?,?)`)
    .run(runId, filePath, "running");

  // Resume map: source rows already imported in any earlier run for this file+target.
  const alreadyDoneStmt = db.prepare(
    `SELECT source_id, target_id FROM migration_state
     WHERE source_file = ? AND source_table = ? AND target_table = ?`);

  const recordState = db.prepare(
    `INSERT OR IGNORE INTO migration_state(source_file,source_table,source_id,target_table,target_id)
     VALUES (?,?,?,?,?)`);

  // Lookups built as we go so prescriptions/batches can resolve legacy parents.
  const ctxBase = { userId, patientIdByLegacy: new Map(), medicineIdByLegacy: new Map() };

  // Fixed order: parents before children so FK lookups work.
  const order = ["patients", "medicines", "medicine_batches", "prescriptions", "transactions"];

  for (const target of order) {
    const cfg = plan?.[target];
    if (!cfg?.enabled || !cfg.source) { logLine(`SKIP ${target}: not enabled`); continue; }
    const source = cfg.source;
    const tReport = { source, inserted: 0, skippedDuplicate: 0, skippedInvalid: 0, errors: [] };
    report.targets[target] = tReport;

    onProgress({ phase: "start", target, processed: 0, total: 0, message: `Reading ${source}…` });
    let rows;
    try { rows = await fetchRows(filePath, source); }
    catch (e) {
      tReport.errors.push("fetch: " + e.message);
      logLine(`ERROR fetching ${source}: ${e.message}`);
      continue;
    }
    const done = new Map();
    for (const r of alreadyDoneStmt.iterate(filePath, source, target)) done.set(r.source_id, r.target_id);

    // Hydrate parent-lookup maps from prior runs so child imports can resume.
    if (target === "patients") for (const [sid, tid] of done) {
      const row = db.prepare("SELECT legacy_reg_id FROM patients WHERE id = ?").get(tid);
      if (row?.legacy_reg_id) ctxBase.patientIdByLegacy.set(row.legacy_reg_id, tid);
    }
    if (target === "medicines") for (const [sid, tid] of done) {
      const row = db.prepare("SELECT legacy_reg_id FROM medicines WHERE id = ?").get(tid);
      if (row?.legacy_reg_id) ctxBase.medicineIdByLegacy.set(row.legacy_reg_id, tid);
    }

    const total = rows.length;
    onProgress({ phase: "progress", target, processed: 0, total, message: `Importing ${total} rows…` });

    // Transaction per target table — atomic commit, full rollback on throw.
    const txn = db.transaction((items) => {
      let processed = 0;
      for (const raw of items) {
        processed++;
        const ctx = { ...ctxBase, idx: processed };
        let t;
        try { t = transform(target, raw, ctx); }
        catch (e) { tReport.skippedInvalid++; tReport.errors.push(`row ${processed}: ${e.message}`); continue; }
        if (!t) { tReport.skippedInvalid++; continue; }
        if (t.skip) { tReport.skippedInvalid++; continue; }
        if (done.has(t.sourceId)) { tReport.skippedDuplicate++; continue; }

        const cols = Object.keys(t.row);
        const placeholders = cols.map(() => "?").join(",");
        const values = cols.map((c) => {
          const v = t.row[c];
          if (v === undefined) return null;
          if (v && typeof v === "object" && !(v instanceof Date)) return JSON.stringify(v);
          return v;
        });
        try {
          db.prepare(`INSERT INTO ${target}(${cols.join(",")}) VALUES (${placeholders})`).run(...values);
          recordState.run(filePath, source, t.sourceId, target, t.row.id);
          tReport.inserted++;
          if (target === "patients"  && t.row.legacy_reg_id) ctxBase.patientIdByLegacy.set(t.row.legacy_reg_id, t.row.id);
          if (target === "medicines" && t.row.legacy_reg_id) ctxBase.medicineIdByLegacy.set(t.row.legacy_reg_id, t.row.id);
        } catch (e) {
          tReport.errors.push(`row ${processed}: ${e.message}`);
          throw e; // bubble → transaction rollback
        }
        if (processed % 25 === 0 || processed === total) {
          onProgress({ phase: "progress", target, processed, total });
        }
      }
    });

    try {
      txn(rows);
      logLine(`OK ${target}: +${tReport.inserted}, dup ${tReport.skippedDuplicate}, invalid ${tReport.skippedInvalid}`);
      onProgress({ phase: "done", target, processed: total, total, message: `${target}: ${tReport.inserted} inserted` });
    } catch (e) {
      logLine(`ROLLBACK ${target}: ${e.message}`);
      tReport.errors.push("rollback: " + e.message);
      onProgress({ phase: "error", target, message: e.message });
      // Continue to next target — partial completion is by design and is
      // recorded in migration_runs.status="partial".
    }
  }

  report.finishedAt = new Date().toISOString();
  const anyErr = Object.values(report.targets).some((t) => t.errors.length > 0);
  const status = anyErr ? "partial" : "completed";
  db.prepare(`UPDATE migration_runs SET finished_at = ?, status = ?, report_json = ?, log_text = ? WHERE id = ?`)
    .run(report.finishedAt, status, JSON.stringify(report), log.join("\n"), runId);

  return { runId, status, report, log: log.join("\n") };
}

module.exports = { listTables, tableRowCount, fetchRows, preview, importAll, DEFAULT_PLAN };
