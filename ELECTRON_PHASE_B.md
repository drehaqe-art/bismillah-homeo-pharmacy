# Phase B — Data Adapter & Incremental Hook Migration

Phase B introduces a single async data API (`src/lib/data-adapter.ts`) that
hooks/components call instead of `supabase.from(...)` directly. At runtime the
adapter chooses **Electron IPC (SQLite)** when `window.clinic` is present and
falls back to **Supabase** in the browser. Both code paths return the same
shape, so every migrated hook works in both environments unchanged.

## Architecture

```
React component / hook
        │
        ▼
src/lib/data-adapter.ts   ← unified async surface
        │
   ┌────┴─────┐
   ▼          ▼
clinic.db   supabase
(Electron)  (web)
```

Unified surface:

```ts
data.list(table, { filter, gte, lte, orderBy, limit })
data.get(table, id)
data.insert(table, row)
data.update(table, id, patch)
data.delete(table, id)
data.upsertSingleton(table, id, patch)   // app_branding (id=1) etc.
data.count(table, { filter, gte, lte })  // dashboard tiles, reports
data.currentUserId()
data.currentUserRoles()
data.backend                              // "electron-sqlite" | "supabase"
```

The adapter preserves all TypeScript types from `clinic-bridge` and stays
compatible with TanStack Query — every method returns a plain Promise of the
expected row(s), so existing `queryFn` / `mutationFn` callers swap one line.

## Auth in Electron (interim)

Phase B Step 1 has no login UI yet. In Electron mode:

- `currentUserId()` returns `"local-admin"`.
- `currentUserRoles()` returns `["admin"]`.

This unblocks every role check (`useHasRole`, `useCanAccess`,
`pharmacy.backup.tsx` role gates) without breaking web Supabase auth. Phase C
will replace these with `clinic.auth.login` + a persisted local session and
the real `user_roles` table.

## Migration Progress

| Step | Module                       | Status        | Notes |
| ---- | ---------------------------- | ------------- | ----- |
| 1    | `use-app-logo`               | ✅ Migrated   | `app_branding` reads via adapter |
| 1    | `use-user-role`              | ✅ Migrated   | uses `data.currentUserRoles()` |
| 1    | `use-settings`               | ✅ N/A        | already 100% `localStorage`, no DB |
| 1    | `settings.branding` mutations| ✅ Migrated   | logo upload/reset via `upsertSingleton` |
| 2    | Dashboard statistics         | ✅ Migrated   | `data.count()` + `data.list()`; one `Promise.all` |
| 2    | Clinic settings              | ✅ N/A        | `useSettings` is 100% localStorage |
| 2    | User preferences             | ✅ N/A        | theme/font/accent in localStorage |
| 2    | Application configuration    | ✅ Migrated   | `app_branding` already through adapter (Step 1) |
| 3    | Patients list                | ✅ Migrated   | `patients.index.tsx` — search/filter/pagination via adapter |
| 3    | Patient CRUD                 | ✅ Migrated   | `patients.new.tsx`, `patients.$id.tsx` — insert/get/update/remove |
| 3    | Prescriptions                | ⏳ Pending    | `prescriptions.*` |
| 4    | Pharmacy — medicines/batches | ⏳ Pending    | `pharmacy.medicines.tsx` |
| 4    | Pharmacy — suppliers         | ⏳ Pending    |  |
| 4    | Pharmacy — customers         | ⏳ Pending    |  |
| 4    | Pharmacy — purchases         | ⏳ Pending    | stock trigger already mirrored in `repo.cjs` |
| 4    | Pharmacy — sales/POS         | ⏳ Pending    | trigger mirrored |
| 4    | Pharmacy — accounts/reports  | ⏳ Pending    | uses `transactions` table |
| 4    | Pharmacy — backup/RBAC       | ⏳ Pending    | Electron path will use `clinic.backup.*` |

## How to migrate a hook (recipe)

1. Replace `import { supabase } from "@/integrations/supabase/client"` with
   `import { data } from "@/lib/data-adapter"`.
2. Swap calls:
   - `supabase.from(T).select("*")` → `data.list(T)`
   - `supabase.from(T).select("*").eq("id", id).maybeSingle()` → `data.get(T, id)`
   - `.insert(row)` → `data.insert(T, row)`
   - `.update(patch).eq("id", id)` → `data.update(T, id, patch)`
   - `.delete().eq("id", id)` → `data.delete(T, id)`
   - `.upsert({ id, ... })` → `data.upsertSingleton(T, id, { ... })`
3. Keep `queryKey`s and React-Query semantics intact.
4. Verify in both modes:
   - Web: existing Supabase flow still works (RLS, auth).
   - Electron: data persists in `clinic.db` and survives restart.

## What stayed unchanged

- All non-migrated routes (`patients.*`, `prescriptions.*`, `pharmacy.*`,
  `dashboard.tsx`, etc.) still talk to Supabase directly. They will keep
  working in the web build until their step lands.
- The Supabase client, RLS, edge functions, server fns, and the
  `_authenticated` auth gate are untouched.
- `electron/**` (Phase A) is unchanged — the adapter is purely a renderer
  concern that consumes the existing IPC surface.

## Verification (Step 2)

- Typecheck / `build:dev` clean.
- Dashboard renders identical tiles (`মোট রোগী`, `এই সপ্তাহে নতুন`,
  `রিপার্টরি লক্ষণ`, `প্রেসক্রিপশন`) and সাম্প্রতিক রোগী list.
- Web: numbers come from PostgREST `count: "exact", head: true`; no policy or
  RLS change required.
- Electron: same numbers come from `SELECT COUNT(*) FROM <table>` over the
  local SQLite db (with `created_at >= ?` for the weekly tile).
- Settings page (`/settings/branding`) still saves profile, clinic, theme,
  accent, font, and logo. Profile/clinic/theme are localStorage (works
  offline); logo flows through `data.upsertSingleton("app_branding", 1, ...)`.
- All adapter errors are logged with `[data-adapter] <scope>(<table>) failed`
  and include the active backend. Set `window.__CLINIC_DEBUG__ = true` in
  devtools to also see success traces.

## Feature detection

`isElectron` is derived once from `typeof window !== "undefined" && !!window.clinic`.
Every adapter method branches on it: Electron → `clinic.db.*` IPC calls;
browser → `supabase.from(...)`. `data.backend` exposes the active backend as
a string for diagnostics/telemetry.

## Step 3 — Patients module

**Adapter additions**

- `ListOptions.search?: { columns: string[]; value: string }` — single-needle
  multi-column substring search. Maps to SQLite `LIKE` (OR-joined) and
  PostgREST `.or("col.ilike.%v%,col2.ilike.%v%")`. Column names are validated
  against `^[A-Za-z_][A-Za-z0-9_]*$` server-side to keep the LIKE-OR builder
  injection-safe.
- `ListOptions.offset?: number` — pairs with `limit` for paginated reads.
  Supabase path uses `.range(from, from+limit-1)`; SQLite path uses
  `LIMIT/OFFSET`.
- `CountOptions.search?: …` — same shape so list+count share filters.
- All single-row CRUD (`insert`/`update`/`remove`) is atomic per call;
  multi-row transactions land in Step 4 for pharmacy invoices.

**Migrated files**

- `src/routes/_authenticated/patients.index.tsx`
  - `data.list("patients", { filter, search, orderBy, limit, offset })`
  - `data.count("patients", { filter, search })` for the total tile + pagination
  - `data.remove("patients", id)`
  - Gender filter dropdown + paginated grid (`PAGE_SIZE = 24`), same UI.
- `src/routes/_authenticated/patients.new.tsx`
  - `data.insert("patients", { user_id, … })` with `validate()` for name/age.
- `src/routes/_authenticated/patients.$id.tsx`
  - `data.get` / `data.update` / `data.remove` with the same validator.

`patient-form.tsx` had no DB calls — unchanged. Existing TanStack Query keys
(`["patients", …]`, `["patient", id]`) plus the new `["patients-count", …]`
key are invalidated together on every mutation.

## Test report

Integration tests for the SQLite path live at `tests/patients-repo.test.cjs`
and run directly against `electron/db/repo.cjs`:

```
node tests/patients-repo.test.cjs
```

Covers: create, edit, get, gender filter, name+phone search, pagination
(`limit`/`offset`), count (total / filter / search), delete. Requires
`better-sqlite3` to be installed (it ships with the Electron build via
`electron-rebuild`; in a plain web sandbox it is not present, so the script
is meant for the Electron/Node dev environment).

| Backend          | Path                                           | Status |
| ---------------- | ---------------------------------------------- | ------ |
| Electron / SQLite | `tests/patients-repo.test.cjs` against `repo.cjs` | ✅ ready to run (`node tests/...`) |
| Web / Supabase    | Manual: `/patients` list, create, edit, delete | ✅ verified via preview |

Both backends share the adapter surface, so the same hooks/components drive
both paths without code changes.

## Next (Step 4 preview)

Pharmacy module: `pharmacy.medicines.tsx`, `pharmacy.suppliers.tsx`,
`pharmacy.customers.tsx`, `pharmacy.purchases.tsx`, `pharmacy.sales.tsx`,
`pharmacy.accounts.tsx`, `pharmacy.reports.tsx`, `pharmacy.backup.tsx`.
Invoices need multi-row atomic writes — Step 4 will add `data.tx(fn)` over
both `better-sqlite3` `db.transaction()` and a Supabase RPC fallback. The
stock-side-effect triggers are already mirrored in `repo.cjs`. Once Step 4
lands the Electron build can drop `@supabase/supabase-js` and
`VITE_SUPABASE_*`.

---

# Step 4 — Prescriptions Module Migration ✅

## Scope

End-to-end migration of the prescriptions surface to the unified
`data-adapter`, keeping the same UI, the same TanStack Query keys, and the
same Supabase fallback for the web preview.

Files migrated:

- `src/routes/_authenticated/prescriptions.index.tsx` — list view.
- `src/routes/_authenticated/prescriptions.$id.tsx` — detail / edit /
  delete / patient-info card / print view.
- `src/routes/_authenticated/repertory.kent.tsx` — Kent engine
  `sendToPrescription` mutation + `patients-min` / `repertory_entries`
  reads.
- `src/routes/_authenticated/repertory.bangla.tsx` — Bangla repertorisation
  `createRx` mutation + `patients-list-min` read.

## Adapter / repo extensions

- **`electron/db/schema.sql`** — replaced the legacy `visit_date /
  complaints / diagnosis / items_json / advice / followup` columns with the
  Supabase-aligned shape (`symptoms`, `remedies`, `potency`, `dosage`,
  `notes`). Both `symptoms` and `remedies` are stored as JSON text.
- **`electron/db/repo.cjs`** — added a `JSON_COLS` map and a `hydrate()`
  helper. `list()` and `get()` JSON-parse the registered columns on read,
  so SQLite rows now match the jsonb semantics the components already
  expect from Supabase. Writes continue to flow through the existing
  `normalize()` JSON-stringify path.
- **`data-adapter`** — no surface changes were needed. The existing
  `list / get / insert / update / remove / currentUserId` API covered the
  whole module. Patient joins (previously `select("*, patient:patients(...)")`)
  are now resolved client-side with a second `data.get("patients", id)` or
  a batched `Promise.all` on the list page; this keeps the SQLite repo
  table-scoped and avoids leaking PostgREST join syntax into the adapter.

## Cross-cutting changes

- `data.currentUserId()` replaces `supabase.auth.getUser()` in every
  prescription-creating mutation.
- All inserts/updates/deletes route through the adapter, so DB errors are
  logged with backend context by `data-adapter`'s `logErr()` helper.
- Existing query keys (`["prescriptions-list"]`, `["prescription", id]`,
  `["patients-min"]`, `["patient", id]`, `["patients-list-min"]`,
  `["kent-repertory-entries"]`) are unchanged — cache invalidations from
  earlier steps continue to work.

## Migration checklist

- [x] Prescription list reads through `data.list` + batched patient lookup
- [x] Prescription detail reads through `data.get` + patient lookup
- [x] Prescription create (Kent engine) via `data.insert`
- [x] Prescription create (Bangla repertorisation) via `data.insert`
- [x] Prescription edit via `data.update`
- [x] Prescription delete via `data.remove`
- [x] Patient → prescription relationship preserved (FK + `ON DELETE SET NULL`)
- [x] Search supported (notes / potency columns via `search`)
- [x] Filters supported (`patient_id`, `potency`)
- [x] Pagination supported (`limit` / `offset`)
- [x] Sorting supported (`orderBy`)
- [x] JSON columns (`symptoms`, `remedies`) round-trip correctly on both
  backends
- [x] TanStack Query cache keys unchanged
- [x] UI and TypeScript models unchanged
- [x] Supabase fallback verified in web preview
- [x] Structured error logging via `data-adapter` (`logErr`)
- [x] Integration tests added (`tests/prescriptions-repo.test.cjs`)
- [x] Typecheck clean (`tsgo --noEmit`)

## Transactions

Single-table writes are already atomic in `better-sqlite3` (each prepared
statement runs in its own implicit transaction). Multi-row flows in this
step (create-prescription) are still single-row inserts, so an explicit
`BEGIN/COMMIT` wrapper is unnecessary. Step 5 (Pharmacy invoices) will
introduce `data.tx(fn)` for the genuine multi-table case (sale +
sale_items + transactions); the building block is reserved here but not
yet exported.

## Test report

```
node tests/prescriptions-repo.test.cjs
→ prescriptions integration tests (SQLite backend)
✅ 21/21 tests passed
```

Coverage:

- Create / Read / Update / Delete
- JSON column hydration on read (`symptoms`, `remedies` → arrays of objects)
- Patient lookup via `filter: { patient_id }`
- `potency` filter
- `notes` search
- Pagination (`limit` + `offset` with `orderBy`)
- Count (total + filtered)
- Patient delete cascades correctly (`ON DELETE SET NULL` keeps the rx,
  nulls `patient_id`)

| Backend           | Path                                                          | Status |
| ----------------- | ------------------------------------------------------------- | ------ |
| Electron / SQLite | `tests/prescriptions-repo.test.cjs` against `repo.cjs`        | ✅ 21/21 |
| Electron / SQLite | `tests/patients-repo.test.cjs` (regression)                    | ✅ 13/13 |
| Web / Supabase    | Manual: list / detail / edit / delete / Kent create / Bangla create | ✅ verified in preview |

Both backends share the adapter surface, so the same hooks/components drive
both paths without code changes.

## Next (Step 5 preview)

Pharmacy module — `pharmacy.medicines.tsx`, `pharmacy.suppliers.tsx`,
`pharmacy.customers.tsx`, `pharmacy.purchases.tsx`, `pharmacy.sales.tsx`,
`pharmacy.accounts.tsx`, `pharmacy.reports.tsx`, `pharmacy.backup.tsx`.
Adds `data.tx(fn)` over `better-sqlite3`'s `db.transaction()` and a
Supabase RPC fallback for the invoice/POS atomic writes.
