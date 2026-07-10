# Phase B – Step 5: Pharmacy Module Migration

পুরো Pharmacy module (9টি route) `data-adapter`-এ migrate করব এবং SQLite parity আনতে `repo.cjs`-এ join + bulk-insert + transaction support যোগ করব।

## ১. Adapter + repo.cjs upgrades (foundation)

### `electron/db/repo.cjs`
- **`select` option**: `list({ select: { customers: "name", patients: "name" } })` → SQLite-এ FK lookup করে nested object বানাবে (Supabase parity)। Implementation: প্রতি related table-এর জন্য আলাদা `prepare/get` cache; results merge করে `row.customers = { name }` shape দেবে।
- **`insertMany(table, rows[])`**: একটাই transaction (`db.transaction()`) — sale_items / purchase_items bulk insert-এর জন্য।
- **`transaction(fn)`** IPC helper: parent + child rows atomic ভাবে save (sale + sale_items + auto stock delta)।
- **Stock triggers parity**: SQLite-এ Postgres triggers নেই, তাই `repo.applyStockDelta(batchId, delta)` helper যোগ করে sale_items/purchase_items/returns insert-এর সময় explicitly call করব। একই ভাবে `transactions` row auto-create করব purchase/sale-এ paid > 0 হলে।
- **`gt`/`lt` filters**: `batches.gt("stock", 0)` support করতে `buildWhere`-এ যোগ করব।

### `src/lib/data-adapter.ts`
- `ListOptions`-এ `select?: Record<string, string>` যোগ; Supabase side `select(...)` string বানিয়ে দেবে (`*,customers(name)`)।
- `insertMany`, `transaction` (Electron only; Supabase-এ fallback = sequential)।
- `gt`/`lt` filter options।

### `electron/ipc.cjs` + `preload.cjs`
- নতুন channels: `db:insertMany`, `db:transaction`।

## ২. Route migrations (পুরো module)

প্রতিটা ফাইলে `supabase.from(...)` → `data.list/get/insert/update/remove/count/insertMany`:

| Route | কী change |
|---|---|
| `pharmacy.index.tsx` | 4টা parallel read → `data.list` + `data.count`, low-stock filter client-side |
| `pharmacy.medicines.tsx` | medicines + batches CRUD |
| `pharmacy.customers.tsx` | customers CRUD + sales aggregate |
| `pharmacy.suppliers.tsx` | suppliers CRUD (already may use adapter — verify) |
| `pharmacy.purchases.tsx` | purchases list (join supplier), new purchase (transaction: purchases + purchase_items + stock delta + txn), return |
| `pharmacy.sales.tsx` | sales list (join customer+patient), new sale (transaction: sales + sale_items + stock delta + txn), return |
| `pharmacy.sales.$id.tsx` | sale_items + batch+medicine join |
| `pharmacy.accounts.tsx` | transactions CRUD with date range |
| `pharmacy.reports.tsx` | 5টা date-ranged report queries |
| `repertory.import.tsx` | bulk insert → `data.insertMany` |

`supabase.auth.getUser()` → `data.currentUserId()` সব জায়গায়।

## ৩. Tests

`tests/pharmacy-repo.test.cjs`:
- Medicines + batches CRUD
- Sale transaction: parent + items + stock decrement + auto txn row
- Purchase transaction: একই, stock increment
- Return flow: stock reverse
- Join helper: `list("sales", { select: { customers: "name" } })` → nested object
- Date range filter on transactions
- Bulk insertMany rollback on error

`tests/patients-repo.test.cjs` + `tests/prescriptions-repo.test.cjs` regression-clean থাকবে।

## ৪. Verification

- `tsgo` typecheck clean
- `node tests/*.test.cjs` সব pass (better-sqlite3 installed হলে)
- Web preview-এ Supabase fallback অপরিবর্তিত — pharmacy pages আগের মত behave করবে

## Technical notes (devs)

- SQLite-এ Postgres `jsonb` triggers নেই → stock + transaction logic application layer-এ duplicate করতে হবে (already documented in `data-adapter`)। Web (Supabase) side-এ DB triggers অপরিবর্তিত — double-write হবে না কারণ adapter সেখানে শুধু parent row insert করে, triggers বাকিটা করে।
- `insertMany` Supabase side = single `.insert(rows)` call; Electron side = `db.transaction(() => rows.forEach(insert))`।
- `select` join Electron side performance: small FK tables (customers, suppliers, patients) → fine for typical pharmacy volumes; বড় হলে `LEFT JOIN` SQL ব্যবহার করব।

## Scope boundary

- শুধু data layer migration; কোনো UI/business logic change নেই।
- Auth (`currentUserId`) Electron side এখনো hardcoded `"local-admin"` — Phase C-তে real login।
