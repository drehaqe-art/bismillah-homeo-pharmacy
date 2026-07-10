// Renderer-side typed shim for the preload bridge (window.clinic).
// In a browser (non-Electron), `clinic` is undefined and `isElectron` is false
// — existing Supabase code continues to run unchanged.

export type ClinicTable =
  | "app_branding" | "patients" | "prescriptions" | "repertory_entries"
  | "suppliers" | "customers" | "medicines" | "medicine_batches"
  | "purchases" | "purchase_items" | "purchase_returns" | "purchase_return_items"
  | "sales" | "sale_items" | "sales_returns" | "sales_return_items"
  | "transactions" | "stock_adjustments" | "user_roles" | "users" | "finance_categories";

export interface ClinicSearchSpec { columns: string[]; value: string }

// Nested FK lookup spec; mirrors Supabase relationship strings.
//   { customers: "name" }                                   → row.customers = { name }
//   { customers: ["name","phone"] }                         → row.customers = { name, phone }
//   { medicine_batches: { cols: ["batch_no"], medicines: "name" } }
//     → row.medicine_batches = { batch_no, medicines: { name } }
export type ClinicSelectSpec = string | string[] | {
  cols?: string | string[];
  [related: string]: string | string[] | { cols?: string | string[]; [k: string]: unknown } | undefined;
};

export interface ClinicListOptions {
  filter?: Record<string, unknown>;
  gte?: Record<string, unknown>;
  lte?: Record<string, unknown>;
  gt?:  Record<string, unknown>;
  lt?:  Record<string, unknown>;
  search?: ClinicSearchSpec;
  orderBy?: { col: string; dir?: "asc" | "desc" };
  limit?: number;
  offset?: number;
  select?: Record<string, ClinicSelectSpec>;
}
export interface ClinicCountOptions {
  filter?: Record<string, unknown>;
  gte?: Record<string, unknown>;
  lte?: Record<string, unknown>;
  gt?:  Record<string, unknown>;
  lt?:  Record<string, unknown>;
  search?: ClinicSearchSpec;
}

export interface ClinicBridge {
  isElectron: true;
  db: {
    list:       <T = Record<string, unknown>>(table: ClinicTable, opts?: ClinicListOptions) => Promise<T[]>;
    get:        <T = Record<string, unknown>>(table: ClinicTable, id: string, select?: Record<string, ClinicSelectSpec>) => Promise<T | undefined>;
    insert:     <T = Record<string, unknown>>(table: ClinicTable, row: Partial<T>) => Promise<T>;
    insertMany: <T = Record<string, unknown>>(table: ClinicTable, rows: Partial<T>[]) => Promise<T[]>;
    update:     <T = Record<string, unknown>>(table: ClinicTable, id: string, patch: Partial<T>) => Promise<T>;
    delete:     (table: ClinicTable, id: string) => Promise<{ ok: true }>;
    deleteWhere:(table: ClinicTable, filter: Record<string, unknown>) => Promise<{ ok: true; count: number }>;
    query:      <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T[]>;
    count:      (table: ClinicTable, opts?: ClinicCountOptions) => Promise<number>;
  };
  auth: {
    login:      (email: string, password: string) => Promise<{ id: string; email: string; display_name?: string; roles: string[] } | null>;
    createUser: (p: { email: string; password: string; display_name?: string; role?: string }) => Promise<{ id: string; email: string; roles: string[] }>;
  };
  backup: { export: () => Promise<{ ok: boolean; path?: string }>; restore: () => Promise<{ ok: boolean }> };
  access: {
    pick: () => Promise<{ ok: boolean; path?: string }>;
    preview: (filePath: string) => Promise<{
      ok: boolean;
      tables: Array<{ table: string; rowCount: number; columns: string[] }>;
      defaults: Record<string, { sourceCandidates: string[] }>;
    }>;
    import: (args: {
      filePath: string;
      plan: Record<string, { source: string; enabled: boolean }>;
      userId?: string;
    }) => Promise<{
      ok: boolean;
      error?: string;
      runId?: string;
      status?: "completed" | "partial" | "failed";
      report?: AccessImportReport;
      log?: string;
    }>;
    runs: () => Promise<Array<{ id: string; source_file: string; started_at: string; finished_at: string | null; status: string }>>;
    onProgress: (h: (e: AccessProgressEvent) => void) => () => void;
  };
  print?: {
    current: () => Promise<{ ok: boolean; canceled?: boolean; error?: string }>;
  };
  app:    { info: () => Promise<{ dbPath: string; userData: string; version: string }> };
}

export type AccessProgressEvent = {
  phase: "start" | "progress" | "done" | "error" | "log";
  target?: string;
  processed?: number;
  total?: number;
  message?: string;
};

export interface AccessImportReport {
  runId: string;
  sourceFile: string;
  startedAt: string;
  finishedAt?: string;
  targets: Record<string, {
    source: string;
    inserted: number;
    skippedDuplicate: number;
    skippedInvalid: number;
    errors: string[];
  }>;
}

declare global { interface Window { clinic?: ClinicBridge } }

export const clinic: ClinicBridge | undefined =
  typeof window !== "undefined" ? window.clinic : undefined;
export const isElectron = !!clinic;
