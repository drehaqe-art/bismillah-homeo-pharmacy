-- বিসমিল্লাহ হোমিও ফার্মেসী — Local SQLite Schema (Phase A)
-- Mirrors the existing Supabase tables 1:1 so Phase B can swap calls cleanly.
-- All ids are TEXT (uuid v4). All timestamps ISO-8601 strings (TEXT).
-- user_id stays in the schema so RLS-style filtering keeps working after migration.

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- ---------- meta ----------
CREATE TABLE IF NOT EXISTS schema_migrations (
  version     INTEGER PRIMARY KEY,
  applied_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------- access-import bookkeeping ----------
-- Tracks every successfully imported source row so a wizard rerun can resume
-- (skip-duplicate) after a crash, machine reboot, or user-initiated pause.
CREATE TABLE IF NOT EXISTS migration_state (
  source_file   TEXT NOT NULL,
  source_table  TEXT NOT NULL,
  source_id     TEXT NOT NULL,
  target_table  TEXT NOT NULL,
  target_id     TEXT NOT NULL,
  imported_at   TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (source_file, source_table, source_id)
);
CREATE INDEX IF NOT EXISTS idx_migration_state_file ON migration_state(source_file);

-- One row per wizard run. Holds the JSON report + textual log so the UI
-- can re-open prior migrations from the same machine.
CREATE TABLE IF NOT EXISTS migration_runs (
  id           TEXT PRIMARY KEY,
  source_file  TEXT NOT NULL,
  started_at   TEXT NOT NULL DEFAULT (datetime('now')),
  finished_at  TEXT,
  status       TEXT NOT NULL DEFAULT 'running',  -- running|completed|failed|partial
  report_json  TEXT,
  log_text     TEXT
);

-- ---------- auth (local) ----------
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,           -- scrypt/bcrypt hash
  display_name  TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_roles (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role       TEXT NOT NULL CHECK (role IN ('admin','pharmacist','accountant')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, role)
);

-- ---------- branding ----------
CREATE TABLE IF NOT EXISTS app_branding (
  id            INTEGER PRIMARY KEY CHECK (id = 1),
  logo_data_url TEXT,
  settings_json TEXT,                    -- JSON blob (fonts, clinic info)
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------- clinical ----------
CREATE TABLE IF NOT EXISTS patients (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL,
  name         TEXT NOT NULL,
  age          INTEGER,
  gender       TEXT,
  phone        TEXT,
  address      TEXT,
  occupation   TEXT,
  marital      TEXT,
  history      TEXT,
  notes        TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now')),
  legacy_reg_id TEXT                       -- preserves the original Reg_ID from imported Access DBs
);
CREATE INDEX IF NOT EXISTS idx_patients_user ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(name);
CREATE INDEX IF NOT EXISTS idx_patients_legacy ON patients(legacy_reg_id);

-- Mirrors the Supabase `prescriptions` table. `symptoms` and `remedies` are
-- JSON-encoded arrays of objects (auto-serialized by repo.normalize).
CREATE TABLE IF NOT EXISTS prescriptions (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL,
  patient_id   TEXT REFERENCES patients(id) ON DELETE SET NULL,
  symptoms     TEXT,                     -- JSON: [{symptom, category}, ...]
  remedies     TEXT,                     -- JSON: [{name, score, hits, potency, dosage, ...}]
  potency      TEXT,
  dosage       TEXT,
  notes        TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now')),
  legacy_reg_id TEXT                       -- preserves the original prescription id from Access
);
CREATE INDEX IF NOT EXISTS idx_rx_patient ON prescriptions(patient_id);
CREATE INDEX IF NOT EXISTS idx_rx_user ON prescriptions(user_id);

CREATE TABLE IF NOT EXISTS repertory_entries (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL,
  source      TEXT,
  chapter     TEXT,
  rubric      TEXT NOT NULL,
  sub_rubric  TEXT,
  remedies    TEXT,                      -- JSON array
  grade_json  TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_rep_rubric ON repertory_entries(rubric);

-- ---------- pharmacy: parties ----------
CREATE TABLE IF NOT EXISTS suppliers (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL,
  name         TEXT NOT NULL,
  phone        TEXT,
  address      TEXT,
  email        TEXT,
  opening_due  REAL NOT NULL DEFAULT 0,
  note         TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customers (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL,
  name         TEXT NOT NULL,
  phone        TEXT,
  address      TEXT,
  opening_due  REAL NOT NULL DEFAULT 0,
  note         TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------- pharmacy: stock ----------
CREATE TABLE IF NOT EXISTS medicines (
  id                    TEXT PRIMARY KEY,
  user_id               TEXT NOT NULL,
  name                  TEXT NOT NULL,
  generic_name          TEXT,
  company               TEXT,
  unit                  TEXT,
  category              TEXT,
  low_stock_threshold   REAL NOT NULL DEFAULT 0,
  note                  TEXT,
  created_at            TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at            TEXT NOT NULL DEFAULT (datetime('now')),
  legacy_reg_id         TEXT              -- original Access medicine code (MedID/ItemCode)
);
CREATE INDEX IF NOT EXISTS idx_med_name ON medicines(name);
CREATE INDEX IF NOT EXISTS idx_med_legacy ON medicines(legacy_reg_id);

CREATE TABLE IF NOT EXISTS medicine_batches (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL,
  medicine_id     TEXT NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  batch_no        TEXT,
  expiry_date     TEXT,
  purchase_price  REAL NOT NULL DEFAULT 0,
  selling_price   REAL NOT NULL DEFAULT 0,
  stock           REAL NOT NULL DEFAULT 0,
  note            TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_batch_med ON medicine_batches(medicine_id);

-- ---------- pharmacy: purchases ----------
CREATE TABLE IF NOT EXISTS purchases (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL,
  supplier_id     TEXT REFERENCES suppliers(id) ON DELETE SET NULL,
  invoice_no      TEXT,
  purchase_date   TEXT,
  subtotal        REAL NOT NULL DEFAULT 0,
  discount        REAL NOT NULL DEFAULT 0,
  total           REAL NOT NULL DEFAULT 0,
  paid            REAL NOT NULL DEFAULT 0,
  due             REAL NOT NULL DEFAULT 0,
  payment_method  TEXT,
  note            TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS purchase_items (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL,
  purchase_id  TEXT NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
  batch_id     TEXT NOT NULL REFERENCES medicine_batches(id) ON DELETE RESTRICT,
  qty          REAL NOT NULL,
  price        REAL NOT NULL,
  total        REAL NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS purchase_returns (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL,
  purchase_id  TEXT REFERENCES purchases(id) ON DELETE SET NULL,
  supplier_id  TEXT REFERENCES suppliers(id) ON DELETE SET NULL,
  return_date  TEXT,
  total        REAL NOT NULL DEFAULT 0,
  note         TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS purchase_return_items (
  id        TEXT PRIMARY KEY,
  user_id   TEXT NOT NULL,
  return_id TEXT NOT NULL REFERENCES purchase_returns(id) ON DELETE CASCADE,
  batch_id  TEXT NOT NULL REFERENCES medicine_batches(id) ON DELETE RESTRICT,
  qty       REAL NOT NULL,
  price     REAL NOT NULL,
  total     REAL NOT NULL
);

-- ---------- pharmacy: sales ----------
CREATE TABLE IF NOT EXISTS sales (
  id              TEXT PRIMARY KEY,
  user_id         TEXT NOT NULL,
  customer_id     TEXT REFERENCES customers(id) ON DELETE SET NULL,
  patient_id      TEXT REFERENCES patients(id) ON DELETE SET NULL,
  invoice_no      TEXT,
  sale_date       TEXT,
  subtotal        REAL NOT NULL DEFAULT 0,
  discount        REAL NOT NULL DEFAULT 0,
  total           REAL NOT NULL DEFAULT 0,
  paid            REAL NOT NULL DEFAULT 0,
  due             REAL NOT NULL DEFAULT 0,
  payment_method  TEXT,
  note            TEXT,
  buyer_name      TEXT,
  buyer_phone     TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sale_items (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL,
  sale_id    TEXT NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  batch_id   TEXT NOT NULL REFERENCES medicine_batches(id) ON DELETE RESTRICT,
  qty        REAL NOT NULL,
  price      REAL NOT NULL,
  cost_price REAL NOT NULL DEFAULT 0,         -- captured at sale time for profit calc
  total      REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sales_returns (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL,
  sale_id     TEXT REFERENCES sales(id) ON DELETE SET NULL,
  customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  return_date TEXT,
  total       REAL NOT NULL DEFAULT 0,
  note        TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sales_return_items (
  id        TEXT PRIMARY KEY,
  user_id   TEXT NOT NULL,
  return_id TEXT NOT NULL REFERENCES sales_returns(id) ON DELETE CASCADE,
  batch_id  TEXT NOT NULL REFERENCES medicine_batches(id) ON DELETE RESTRICT,
  qty       REAL NOT NULL,
  price     REAL NOT NULL,
  total     REAL NOT NULL
);

-- ---------- pharmacy: accounts ----------
CREATE TABLE IF NOT EXISTS transactions (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL,
  txn_type   TEXT NOT NULL CHECK (txn_type IN ('income','expense','purchase_payment','sale_receipt')),
  category   TEXT,
  amount     REAL NOT NULL,
  txn_date   TEXT NOT NULL,
  note       TEXT,
  ref_table  TEXT,
  ref_id     TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_txn_date ON transactions(txn_date);
CREATE INDEX IF NOT EXISTS idx_txn_type ON transactions(txn_type);

CREATE TABLE IF NOT EXISTS stock_adjustments (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL,
  batch_id   TEXT NOT NULL REFERENCES medicine_batches(id) ON DELETE CASCADE,
  delta      REAL NOT NULL,
  reason     TEXT,
  adj_date   TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
