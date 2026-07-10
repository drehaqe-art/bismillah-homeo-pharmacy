// SQLite database singleton — Phase A.
// Opens (or creates) clinic.db under Electron's userData directory and
// runs ordered migrations. Used by IPC handlers and stock triggers.
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

let Database;
try {
  Database = require("better-sqlite3");
} catch (e) {
  // Allows main process to boot even before the native module is built.
  // IPC handlers will surface a clear error when invoked.
  console.warn("[db] better-sqlite3 not installed yet:", e.message);
}

let _db = null;
let _dbPath = null;

function resolveDbPath(app) {
  if (process.env.CLINIC_DB_PATH) return process.env.CLINIC_DB_PATH;
  const dir = app ? app.getPath("userData") : path.join(__dirname, "..", "..", ".clinic-data");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "clinic.db");
}

function getDb(app) {
  if (_db) return _db;
  if (!Database) throw new Error("better-sqlite3 not installed. Run: npm install better-sqlite3");
  _dbPath = resolveDbPath(app);
  _db = new Database(_dbPath);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");
  runMigrations(_db);
  return _db;
}

function runMigrations(db) {
  const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  db.exec(schemaSql);

  // Future incremental migrations go here, keyed by integer version.
  // ALTER TABLE is used (not CREATE) because CREATE TABLE IF NOT EXISTS is a no-op
  // on databases created by earlier schema versions.
  const migrations = [
    { version: 2, up: (d) => {
      const has = (table, col) => d.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === col);
      if (!has("patients", "legacy_reg_id"))      d.exec("ALTER TABLE patients ADD COLUMN legacy_reg_id TEXT");
      if (!has("medicines", "legacy_reg_id"))     d.exec("ALTER TABLE medicines ADD COLUMN legacy_reg_id TEXT");
      if (!has("prescriptions", "legacy_reg_id")) d.exec("ALTER TABLE prescriptions ADD COLUMN legacy_reg_id TEXT");
      d.exec("CREATE INDEX IF NOT EXISTS idx_patients_legacy ON patients(legacy_reg_id)");
      d.exec("CREATE INDEX IF NOT EXISTS idx_med_legacy ON medicines(legacy_reg_id)");
    } },
  ];
  const current = db.prepare("SELECT COALESCE(MAX(version),0) AS v FROM schema_migrations").get().v;
  const insert = db.prepare("INSERT INTO schema_migrations(version) VALUES (?)");
  for (const m of migrations) {
    if (m.version > current) {
      db.transaction(() => { m.up(db); insert.run(m.version); })();
    }
  }
  if (current === 0) insert.run(1);
}

function dbPath() { return _dbPath; }

function backup(destPath) {
  if (!_db) throw new Error("DB not open");
  return _db.backup(destPath);
}

function uuid() { return crypto.randomUUID(); }

module.exports = { getDb, dbPath, backup, uuid };
