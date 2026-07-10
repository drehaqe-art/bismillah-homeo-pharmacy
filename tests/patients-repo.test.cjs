// Integration test: SQLite repo (Electron backend) — run with `node tests/patients-repo.test.cjs`.
// Verifies create, edit, delete, search, filter, pagination against the actual better-sqlite3 repo.
// Web (Supabase) path is exercised in the browser and shares the same adapter shape.

const path = require("path");
const fs = require("fs");
const os = require("os");

// Redirect DB to a temp file so we don't touch the user's data.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "clinic-test-"));
process.env.CLINIC_DB_PATH = path.join(TMP, "test.db");

const repo = require("../electron/db/repo.cjs");
const { getDb } = require("../electron/db/index.cjs");
getDb();

let failed = 0;
function eq(actual, expected, msg) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? "✅" : "❌"} ${msg}`, ok ? "" : `\n   got: ${JSON.stringify(actual)}\n   exp: ${JSON.stringify(expected)}`);
  if (!ok) failed++;
}
function truthy(v, msg) {
  const ok = !!v;
  console.log(`${ok ? "✅" : "❌"} ${msg}`);
  if (!ok) failed++;
}

(function run() {
  console.log("→ patients integration tests (SQLite backend)\n");

  // CREATE
  const a = repo.insert("patients", { user_id: "u1", name: "রহিম উদ্দিন", age: 40, gender: "male", phone: "01711000001", address: "Dhaka" });
  const b = repo.insert("patients", { user_id: "u1", name: "করিম মিয়া",   age: 30, gender: "male", phone: "01811000002", address: "Chittagong" });
  const c = repo.insert("patients", { user_id: "u1", name: "ফাতেমা বেগম", age: 25, gender: "female", phone: "01911000003", address: "Sylhet" });
  truthy(a.id && b.id && c.id, "create: returns ids");

  // GET
  const got = repo.get("patients", a.id);
  eq(got.name, "রহিম উদ্দিন", "get: round-trips name");

  // EDIT
  repo.update("patients", a.id, { phone: "01711999999" });
  eq(repo.get("patients", a.id).phone, "01711999999", "update: phone changed");

  // FILTER (gender)
  const males = repo.list("patients", { filter: { gender: "male" } });
  eq(males.length, 2, "filter: gender=male returns 2");

  // SEARCH (name + phone)
  const byName = repo.list("patients", { search: { columns: ["name", "phone"], value: "ফাতেমা" } });
  eq(byName.length, 1, "search: name match");
  const byPhone = repo.list("patients", { search: { columns: ["name", "phone"], value: "01811" } });
  eq(byPhone.length, 1, "search: phone match");

  // PAGINATION
  const p1 = repo.list("patients", { orderBy: { col: "name", dir: "asc" }, limit: 2, offset: 0 });
  const p2 = repo.list("patients", { orderBy: { col: "name", dir: "asc" }, limit: 2, offset: 2 });
  eq(p1.length, 2, "pagination: page 1 returns 2");
  eq(p2.length, 1, "pagination: page 2 returns 1");

  // COUNT
  eq(repo.count("patients"), 3, "count: total = 3");
  eq(repo.count("patients", { filter: { gender: "female" } }), 1, "count: female = 1");
  eq(repo.count("patients", { search: { columns: ["name"], value: "মিয়া" } }), 1, "count: search match");

  // DELETE
  repo.remove("patients", b.id);
  eq(repo.count("patients"), 2, "delete: removed one row");
  eq(repo.get("patients", b.id), undefined, "delete: row gone");

  console.log(`\n${failed === 0 ? "🎉 all patients tests passed" : `❌ ${failed} test(s) failed`}`);
  process.exit(failed === 0 ? 0 : 1);
})();
