// Phase B — unified data adapter.
//
// Hooks/components call ONE async API; the adapter routes to Electron
// (SQLite via IPC) when `window.clinic` is present and Supabase otherwise.
import {
  clinic, isElectron,
  type ClinicTable, type ClinicListOptions, type ClinicCountOptions, type ClinicSelectSpec,
} from "./clinic-bridge";
import { supabase } from "@/integrations/supabase/client";
import { logActivity } from "./activity-log";

// Tables whose create/edit/delete should appear in the admin activity log.
const AUDITED: ReadonlySet<string> = new Set<string>([
  "patients", "prescriptions",
  "medicines", "medicine_batches",
  "sales", "sale_items", "sales_returns",
  "purchases", "purchase_returns",
  "suppliers", "customers",
  "finance_categories", "transactions",
  "app_branding", "stock_adjustments",
  "user_roles",
]);
function audit(table: string, action: "create" | "update" | "delete", entity_id?: string, details?: Record<string, unknown>) {
  if (!AUDITED.has(table)) return;
  logActivity({ action, entity: table, entity_id, details });
}

export type DataTable = ClinicTable;
export type ListOptions = ClinicListOptions;
export type CountOptions = ClinicCountOptions;
export type SelectSpec = ClinicSelectSpec;

const DEBUG = typeof window !== "undefined" && (window as { __CLINIC_DEBUG__?: boolean }).__CLINIC_DEBUG__ === true;
function logErr(scope: string, table: string, err: unknown) {
  // eslint-disable-next-line no-console
  console.error(`[data-adapter] ${scope}(${table}) failed`, {
    backend: isElectron ? "electron-sqlite" : "supabase",
    error: err,
  });
}
function logOk(scope: string, table: string, extra?: Record<string, unknown>) {
  if (!DEBUG) return;
  // eslint-disable-next-line no-console
  console.debug(`[data-adapter] ${scope}(${table})`, { backend: isElectron ? "electron-sqlite" : "supabase", ...extra });
}

// Convert nested select spec → Supabase relationship string.
//   { customers: "name", patients: ["name","phone"] }
//   → "*,customers(name),patients(name,phone)"
function specToFragment(spec: SelectSpec): string {
  if (typeof spec === "string") return spec;
  if (Array.isArray(spec)) return spec.join(",");
  const colsRaw = (spec as { cols?: string | string[] }).cols;
  const cols = Array.isArray(colsRaw) ? colsRaw.join(",") : (colsRaw ?? "");
  const nested = Object.entries(spec)
    .filter(([k]) => k !== "cols")
    .map(([k, v]) => `${k}(${specToFragment(v as SelectSpec)})`)
    .join(",");
  return [cols, nested].filter(Boolean).join(",");
}
function buildSelectString(select?: Record<string, SelectSpec>): string {
  if (!select) return "*";
  const parts = ["*"];
  for (const [rel, spec] of Object.entries(select)) parts.push(`${rel}(${specToFragment(spec)})`);
  return parts.join(",");
}

function applyRange<T>(q: T, opts: { gte?: Record<string, unknown>; lte?: Record<string, unknown>; gt?: Record<string, unknown>; lt?: Record<string, unknown> }): T {
  let r = q as unknown as { gte: Function; lte: Function; gt: Function; lt: Function };
  for (const [k, v] of Object.entries(opts.gte ?? {})) r = r.gte(k, v);
  for (const [k, v] of Object.entries(opts.lte ?? {})) r = r.lte(k, v);
  for (const [k, v] of Object.entries(opts.gt  ?? {})) r = r.gt(k, v);
  for (const [k, v] of Object.entries(opts.lt  ?? {})) r = r.lt(k, v);
  return r as unknown as T;
}

function escSearch(v: string) { return v.replace(/[(),]/g, " ").trim(); }
function applySearch<T>(q: T, search?: { columns: string[]; value: string }): T {
  if (!search?.value || !search.columns?.length) return q;
  const needle = `%${escSearch(search.value)}%`;
  const expr = search.columns.map((c) => `${c}.ilike.${needle}`).join(",");
  return (q as unknown as { or: (e: string) => T }).or(expr);
}

async function list<T = Record<string, unknown>>(table: DataTable, opts: ListOptions = {}): Promise<T[]> {
  try {
    if (isElectron && clinic) {
      const rows = await clinic.db.list<T>(table, opts);
      logOk("list", table, { rows: rows.length });
      return rows;
    }
    let q = supabase.from(table as never).select(buildSelectString(opts.select)) as unknown as {
      eq: (k: string, v: unknown) => typeof q;
      order: (c: string, o: { ascending: boolean }) => typeof q;
      range: (a: number, b: number) => typeof q;
    };
    for (const [k, v] of Object.entries(opts.filter ?? {})) {
      if (v === null) q = (q as unknown as { is: (k: string, v: null) => typeof q }).is(k, null);
      else q = q.eq(k, v);
    }
    q = applyRange(q, opts);
    q = applySearch(q, opts.search);
    if (opts.orderBy) q = q.order(opts.orderBy.col, { ascending: opts.orderBy.dir !== "desc" });
    if (opts.limit) {
      const from = opts.offset ?? 0;
      q = q.range(from, from + opts.limit - 1);
    } else if (opts.offset) {
      q = q.range(opts.offset, opts.offset + 999);
    }
    const { data, error } = (await (q as unknown as PromiseLike<{ data: T[] | null; error: Error | null }>));
    if (error) throw error;
    logOk("list", table, { rows: data?.length ?? 0 });
    return (data ?? []) as T[];
  } catch (err) { logErr("list", table, err); throw err; }
}

async function get<T = Record<string, unknown>>(table: DataTable, id: string, select?: Record<string, SelectSpec>): Promise<T | null> {
  try {
    if (isElectron && clinic) return (await clinic.db.get<T>(table, id, select)) ?? null;
    const { data, error } = await supabase.from(table as never).select(buildSelectString(select)).eq("id", id).maybeSingle();
    if (error) throw error;
    return (data ?? null) as T | null;
  } catch (err) { logErr("get", table, err); throw err; }
}

async function insert<T = Record<string, unknown>>(table: DataTable, row: Partial<T>): Promise<T> {
  try {
    let result: T;
    if (isElectron && clinic) result = await clinic.db.insert<T>(table, row);
    else {
      const { data, error } = await supabase.from(table as never).insert(row as never).select().single();
      if (error) throw error;
      result = data as T;
    }
    const rid = (result as { id?: string } | null)?.id;
    audit(table, "create", rid, summarize(row as Record<string, unknown>));
    return result;
  } catch (err) { logErr("insert", table, err); throw err; }
}

async function insertMany<T = Record<string, unknown>>(table: DataTable, rows: Partial<T>[]): Promise<T[]> {
  try {
    if (!rows.length) return [];
    let result: T[];
    if (isElectron && clinic) result = await clinic.db.insertMany<T>(table, rows);
    else {
      const { data, error } = await supabase.from(table as never).insert(rows as never).select();
      if (error) throw error;
      result = (data ?? []) as T[];
    }
    audit(table, "create", undefined, { bulk: result.length });
    return result;
  } catch (err) { logErr("insertMany", table, err); throw err; }
}

async function update<T = Record<string, unknown>>(table: DataTable, id: string, patch: Partial<T>): Promise<T> {
  try {
    let result: T;
    if (isElectron && clinic) result = await clinic.db.update<T>(table, id, patch);
    else {
      const { data, error } = await supabase.from(table as never).update(patch as never).eq("id", id).select().single();
      if (error) throw error;
      result = data as T;
    }
    audit(table, "update", id, summarize(patch as Record<string, unknown>));
    return result;
  } catch (err) { logErr("update", table, err); throw err; }
}

async function remove(table: DataTable, id: string): Promise<void> {
  try {
    if (isElectron && clinic) { await clinic.db.delete(table, id); }
    else {
      const { error } = await supabase.from(table as never).delete().eq("id", id);
      if (error) throw error;
    }
    audit(table, "delete", id);
  } catch (err) { logErr("delete", table, err); throw err; }
}

async function removeWhere(table: DataTable, filter: Record<string, unknown>): Promise<number> {
  try {
    let n = 0;
    if (isElectron && clinic) n = (await clinic.db.deleteWhere(table, filter)).count;
    else {
      let q = supabase.from(table as never).delete() as unknown as { eq: (k: string, v: unknown) => typeof q };
      for (const [k, v] of Object.entries(filter)) q = q.eq(k, v);
      const { error } = await (q as unknown as PromiseLike<{ error: Error | null }>);
      if (error) throw error;
    }
    audit(table, "delete", undefined, { filter, count: n });
    return n;
  } catch (err) { logErr("deleteWhere", table, err); throw err; }
}

// Keep audit payload small — pick a few useful identity/name-ish fields.
function summarize(row: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!row) return undefined;
  const keys = ["name", "patient_code", "invoice_no", "phone", "batch_no", "role", "kind", "category", "amount", "total", "paid"];
  const out: Record<string, unknown> = {};
  for (const k of keys) if (row[k] !== undefined && row[k] !== null) out[k] = row[k];
  return Object.keys(out).length ? out : undefined;
}

async function upsertSingleton<T = Record<string, unknown>>(
  table: DataTable, id: string | number, patch: Partial<T>,
): Promise<T> {
  try {
    if (isElectron && clinic) {
      const existing = await clinic.db.get<T>(table, String(id));
      if (existing) return clinic.db.update<T>(table, String(id), patch);
      return clinic.db.insert<T>(table, { id, ...patch } as Partial<T>);
    }
    const { data, error } = await supabase.from(table as never)
      .upsert({ id, ...patch } as never).select().single();
    if (error) throw error;
    return data as T;
  } catch (err) { logErr("upsertSingleton", table, err); throw err; }
}

async function count(table: DataTable, opts: CountOptions = {}): Promise<number> {
  try {
    if (isElectron && clinic) {
      const n = await clinic.db.count(table, opts);
      logOk("count", table, { n });
      return n;
    }
    let q = supabase.from(table as never).select("*", { count: "exact", head: true }) as unknown as {
      eq: (k: string, v: unknown) => typeof q;
    };
    for (const [k, v] of Object.entries(opts.filter ?? {})) q = q.eq(k, v);
    q = applyRange(q, opts);
    q = applySearch(q, opts.search);
    const { count: c, error } = (await (q as unknown as PromiseLike<{ count: number | null; error: Error | null }>));
    if (error) throw error;
    logOk("count", table, { n: c ?? 0 });
    return c ?? 0;
  } catch (err) { logErr("count", table, err); throw err; }
}

async function currentUserId(): Promise<string | null> {
  if (isElectron) return "local-admin"; // Phase C wires real login.
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

async function currentUserRoles(): Promise<string[]> {
  if (isElectron && clinic) return ["admin"]; // Phase C: real roles.
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return [];
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
  return ((data ?? []) as { role: string }[]).map((r) => r.role);
}

export const data = {
  isElectron,
  backend: isElectron ? ("electron-sqlite" as const) : ("supabase" as const),
  list, get, insert, insertMany, update, remove, removeWhere,
  upsertSingleton, count,
  currentUserId, currentUserRoles,
};
