// Integration test: SQLite repo — prescriptions module.
// Run with `node tests/prescriptions-repo.test.cjs`.
// Mirrors patients-repo.test.cjs and covers CRUD + patient lookup, search,
// pagination, filters, and JSON column round-tripping.

const path = require("path");
const fs = require("fs");
const os = require("os");

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "clinic-rx-test-"));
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
  console.log("→ prescriptions integration tests (SQLite backend)\n");

  // Seed two patients.
  const rahim = repo.insert("patients", { user_id: "u1", name: "রহিম উদ্দিন", age: 40, gender: "male", phone: "01711000001" });
  const fatema = repo.insert("patients", { user_id: "u1", name: "ফাতেমা বেগম", age: 25, gender: "female" });

  // CREATE — JSON arrays for symptoms/remedies should round-trip.
  const rx1 = repo.insert("prescriptions", {
    user_id: "u1",
    patient_id: rahim.id,
    symptoms: [{ symptom: "মাথা ব্যথা", category: "Head" }],
    remedies: [{ name: "Belladonna", score: 12, hits: 3, grade: 3 }],
    potency: "30C",
    dosage: "দিনে ৩ বার",
    notes: "ভোরে",
  });
  const rx2 = repo.insert("prescriptions", {
    user_id: "u1",
    patient_id: fatema.id,
    symptoms: [{ symptom: "জ্বর", category: "Generalities" }],
    remedies: [{ name: "Aconite", score: 9, hits: 2, grade: 3 }],
    potency: "200C",
    dosage: "দিনে ২ বার",
  });
  truthy(rx1.id && rx2.id, "create: returns ids");

  // READ — JSON columns hydrate back to arrays/objects.
  const got = repo.get("prescriptions", rx1.id);
  eq(got.potency, "30C", "get: scalar column round-trips");
  truthy(Array.isArray(got.symptoms), "get: symptoms hydrated to array");
  truthy(Array.isArray(got.remedies), "get: remedies hydrated to array");
  eq(got.remedies[0].name, "Belladonna", "get: remedies[0].name preserved");
  eq(got.symptoms[0].category, "Head", "get: symptoms[0].category preserved");

  // UPDATE — overwrite remedies JSON + notes.
  repo.update("prescriptions", rx1.id, {
    remedies: [
      { name: "Belladonna", score: 14, hits: 4 },
      { name: "Hyoscyamus", score: 8, hits: 2 },
    ],
    notes: "সংশোধিত",
  });
  const after = repo.get("prescriptions", rx1.id);
  eq(after.remedies.length, 2, "update: remedies replaced (length=2)");
  eq(after.notes, "সংশোধিত", "update: notes saved");

  // PATIENT LOOKUP — relationship via patient_id filter.
  const forRahim = repo.list("prescriptions", { filter: { patient_id: rahim.id } });
  eq(forRahim.length, 1, "patient lookup: 1 rx for রহিম");
  eq(forRahim[0].patient_id, rahim.id, "patient lookup: patient_id matches");

  // FILTER — by potency.
  const c200 = repo.list("prescriptions", { filter: { potency: "200C" } });
  eq(c200.length, 1, "filter: potency=200C returns 1");

  // SEARCH — substring across notes/potency.
  const byNotes = repo.list("prescriptions", { search: { columns: ["notes"], value: "সংশোধিত" } });
  eq(byNotes.length, 1, "search: notes match");

  // PAGINATION + sorting.
  const p1 = repo.list("prescriptions", { orderBy: { col: "created_at", dir: "desc" }, limit: 1, offset: 0 });
  const p2 = repo.list("prescriptions", { orderBy: { col: "created_at", dir: "desc" }, limit: 1, offset: 1 });
  eq(p1.length, 1, "pagination: page 1 returns 1");
  eq(p2.length, 1, "pagination: page 2 returns 1");
  truthy(p1[0].id !== p2[0].id, "pagination: different rows per page");

  // COUNT.
  eq(repo.count("prescriptions"), 2, "count: total = 2");
  eq(repo.count("prescriptions", { filter: { patient_id: fatema.id } }), 1, "count: by patient = 1");

  // DELETE.
  repo.remove("prescriptions", rx2.id);
  eq(repo.count("prescriptions"), 1, "delete: removed one");
  eq(repo.get("prescriptions", rx2.id), undefined, "delete: row gone");

  // Patient ON DELETE SET NULL — removing patient should not orphan-crash.
  repo.remove("patients", rahim.id);
  const stillThere = repo.get("prescriptions", rx1.id);
  truthy(stillThere, "patient delete: rx remains");
  eq(stillThere.patient_id, null, "patient delete: patient_id set to NULL");

  console.log(`\n${failed === 0 ? "🎉 all prescriptions tests passed" : `❌ ${failed} test(s) failed`}`);
  process.exit(failed === 0 ? 0 : 1);
})();
