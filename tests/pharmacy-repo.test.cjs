// Integration test: SQLite repo — pharmacy module.
// Run with `node tests/pharmacy-repo.test.cjs`.
// Covers medicine/batch CRUD, sale+items transaction with stock decrement
// and auto-transactions row, purchase parity, returns, nested join helper,
// date-range filters, and atomic insertMany rollback.

const path = require("path");
const fs = require("fs");
const os = require("os");

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "clinic-pharm-test-"));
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
function close(actual, expected, eps, msg) {
  const ok = Math.abs(Number(actual) - Number(expected)) < (eps ?? 0.001);
  console.log(`${ok ? "✅" : "❌"} ${msg}`, ok ? "" : `(got ${actual}, exp ${expected})`);
  if (!ok) failed++;
}

(function run() {
  console.log("→ pharmacy integration tests (SQLite backend)\n");

  // ---- Seed parties + medicine + batch ----
  const supplier = repo.insert("suppliers", { user_id: "u1", name: "ABC সরবরাহ", opening_due: 0 });
  const customer = repo.insert("customers", { user_id: "u1", name: "নবী হোসেন", phone: "01700000001", opening_due: 0 });
  const med = repo.insert("medicines", { user_id: "u1", name: "Belladonna 30", unit: "drops", low_stock_threshold: 5 });
  const batch = repo.insert("medicine_batches", {
    user_id: "u1", medicine_id: med.id, batch_no: "B-001",
    expiry_date: "2027-12-31", purchase_price: 10, selling_price: 25, stock: 100,
  });
  truthy(med.id && batch.id && supplier.id, "seed: ids generated");

  // ---- SELECT helper: nested FK lookup ----
  const batchesJoined = repo.list("medicine_batches", { select: { medicines: "name" } });
  eq(batchesJoined[0].medicines?.name, "Belladonna 30", "select: medicine_batches.medicines(name) joined");

  // ---- gt filter: only batches with stock > 0 ----
  const inStock = repo.list("medicine_batches", { gt: { stock: 0 } });
  eq(inStock.length, 1, "gt filter: stock > 0 returns the seeded batch");

  // ---- Purchase txn: parent + items + stock increment + auto transactions row ----
  const purchase = repo.insert("purchases", {
    user_id: "u1", supplier_id: supplier.id, invoice_no: "P-1",
    purchase_date: "2026-06-01", subtotal: 200, discount: 0, total: 200, paid: 200, due: 0,
  });
  repo.insertMany("purchase_items", [
    { user_id: "u1", purchase_id: purchase.id, batch_id: batch.id, qty: 20, price: 10, total: 200 },
  ]);
  const afterPurchase = repo.get("medicine_batches", batch.id);
  eq(afterPurchase.stock, 120, "purchase: stock incremented by qty");
  const purTxn = repo.list("transactions", { filter: { ref_id: purchase.id } });
  eq(purTxn.length, 1, "purchase: auto-transaction row created");
  eq(purTxn[0].txn_type, "purchase_payment", "purchase: txn_type = purchase_payment");
  close(purTxn[0].amount, 200, 0.01, "purchase: txn amount matches paid");

  // ---- Sale txn: parent + items + stock decrement + auto transactions row ----
  const sale = repo.insert("sales", {
    user_id: "u1", customer_id: customer.id, invoice_no: "S-1",
    sale_date: "2026-06-02", subtotal: 75, discount: 0, total: 75, paid: 75, due: 0,
    payment_method: "cash",
  });
  repo.insertMany("sale_items", [
    { user_id: "u1", sale_id: sale.id, batch_id: batch.id, qty: 3, price: 25, cost_price: 10, total: 75 },
  ]);
  const afterSale = repo.get("medicine_batches", batch.id);
  eq(afterSale.stock, 117, "sale: stock decremented by qty");
  const saleTxn = repo.list("transactions", { filter: { ref_id: sale.id } });
  eq(saleTxn[0].txn_type, "sale_receipt", "sale: auto-transaction txn_type = sale_receipt");

  // ---- Nested join: sale_items → medicine_batches → medicines ----
  const items = repo.list("sale_items", {
    filter: { sale_id: sale.id },
    select: { medicine_batches: { cols: ["batch_no", "expiry_date"], medicines: "name" } },
  });
  eq(items[0].medicine_batches?.batch_no, "B-001", "nested join: batch_no fetched");
  eq(items[0].medicine_batches?.medicines?.name, "Belladonna 30", "nested join: medicines.name fetched");

  // ---- Sales return: stock comes back ----
  const sret = repo.insert("sales_returns", { user_id: "u1", sale_id: sale.id, total: 75 });
  repo.insertMany("sales_return_items", [
    { user_id: "u1", return_id: sret.id, batch_id: batch.id, qty: 1, price: 25, total: 25 },
  ]);
  eq(repo.get("medicine_batches", batch.id).stock, 118, "sales return: stock incremented");

  // ---- Date-range filter on transactions ----
  const inRange = repo.list("transactions", { gte: { txn_date: "2026-06-01" }, lte: { txn_date: "2026-06-02" } });
  eq(inRange.length, 2, "date range: 2 transactions in window");
  const noneRange = repo.list("transactions", { gte: { txn_date: "2027-01-01" } });
  eq(noneRange.length, 0, "date range: empty result when window misses everything");

  // ---- count() respects filters ----
  eq(repo.count("sales"), 1, "count: sales = 1");
  eq(repo.count("transactions", { filter: { txn_type: "sale_receipt" } }), 1, "count: filtered transactions = 1");

  // ---- Join on sales: customer name ----
  const salesJoined = repo.list("sales", { select: { customers: "name", patients: "name" } });
  eq(salesJoined[0].customers?.name, "নবী হোসেন", "sales join: customers.name");
  eq(salesJoined[0].patients, null, "sales join: patients null when no patient_id");

  // ---- insertMany rollback on error ----
  const before = repo.get("medicine_batches", batch.id).stock;
  let threw = false;
  try {
    repo.insertMany("sale_items", [
      { user_id: "u1", sale_id: sale.id, batch_id: batch.id, qty: 1, price: 25, cost_price: 10, total: 25 },
      // second row references a non-existent batch → FK violation → rollback
      { user_id: "u1", sale_id: sale.id, batch_id: "00000000-0000-0000-0000-000000000000", qty: 1, price: 25, cost_price: 10, total: 25 },
    ]);
  } catch { threw = true; }
  truthy(threw, "insertMany: throws on FK violation");
  eq(repo.get("medicine_batches", batch.id).stock, before, "insertMany: stock unchanged after rollback");

  // ---- Stock adjustment ----
  repo.insert("stock_adjustments", { user_id: "u1", batch_id: batch.id, delta: -5, reason: "ক্ষতি" });
  eq(repo.get("medicine_batches", batch.id).stock, before - 5, "stock adjustment: applied delta");

  // ---- removeWhere ----
  repo.insert("repertory_entries", { user_id: "u1", rubric: "মাথা ব্যথা", remedies: [{ name: "Bell", grade: 3 }] });
  repo.insert("repertory_entries", { user_id: "u2", rubric: "জ্বর", remedies: [{ name: "Acon", grade: 2 }] });
  eq(repo.count("repertory_entries"), 2, "repertory: 2 rows seeded");
  const wiped = repo.removeWhere("repertory_entries", { user_id: "u1" });
  eq(wiped.count, 1, "removeWhere: removed 1 row");
  eq(repo.count("repertory_entries"), 1, "removeWhere: 1 row left");

  console.log(`\n${failed === 0 ? "🎉 all pharmacy tests passed" : `❌ ${failed} test(s) failed`}`);
  process.exit(failed === 0 ? 0 : 1);
})();
