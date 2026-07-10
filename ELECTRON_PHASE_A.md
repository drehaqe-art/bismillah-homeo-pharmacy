# Phase A — SQLite Foundation (Architecture)

This phase introduces a complete local database layer **alongside** the
existing Supabase setup. Nothing in `src/routes/**` or `src/hooks/**` is
changed yet — the app keeps working unmodified.

## What was added

```
electron/
├── main.cjs            # registers IPC + loads preload (already existed, updated)
├── preload.cjs         # contextBridge → window.clinic (secure RPC surface)
├── ipc.cjs             # ipcMain.handle(...) for every channel
└── db/
    ├── schema.sql      # full SQLite schema (mirrors all 19 Supabase tables)
    ├── index.cjs       # better-sqlite3 singleton + migration runner
    ├── auth.cjs        # local scrypt-based login + admin seed
    └── repo.cjs        # generic CRUD + stock-trigger side effects

src/lib/clinic-bridge.ts   # typed renderer-side shim (window.clinic)
```

## Install (one-time, on the Windows / target machine)

```bash
npm install --save-dev electron @electron/packager
npm install better-sqlite3
# better-sqlite3 is native — Electron rebuild required:
npx electron-rebuild -f -w better-sqlite3
```

The app boots even if `better-sqlite3` is missing; IPC calls just throw a
clear "not installed" error. This keeps web-only development unblocked.

## Database location

`clinic.db` is created inside Electron's `app.getPath("userData")`:

| OS      | Path                                                |
| ------- | --------------------------------------------------- |
| Windows | `%APPDATA%\BismillahHomeoPharmacy\clinic.db`        |
| macOS   | `~/Library/Application Support/.../clinic.db`       |
| Linux   | `~/.config/.../clinic.db`                           |

Override with the `CLINIC_DB_PATH` env var for tests.

## Schema

`electron/db/schema.sql` defines every table the Supabase migrations created:

- **Auth** — `users`, `user_roles`
- **Branding** — `app_branding`
- **Clinical** — `patients`, `prescriptions`, `repertory_entries`
- **Pharmacy** — `suppliers`, `customers`, `medicines`, `medicine_batches`,
  `purchases` (+ items, returns), `sales` (+ items, returns),
  `transactions`, `stock_adjustments`
- **Meta** — `schema_migrations` (incremental versioning)

Stock triggers are reproduced inside `repo.cjs` (`applyStockSideEffect`)
so inserting a `sale_item` automatically decrements `medicine_batches.stock`
and inserting a `sale` with `paid > 0` automatically writes a
`transactions` row — same semantics as the Supabase `trg_*` functions.

## IPC channels

All renderer → main calls go through `window.clinic` (exposed by
`preload.cjs` via `contextBridge`). Channels:

| Channel             | Purpose                                  |
| ------------------- | ---------------------------------------- |
| `db:list`           | `SELECT * FROM <table>` + filter/order   |
| `db:get`            | by id                                    |
| `db:insert`         | INSERT (auto-uuid, triggers fire)        |
| `db:update`         | UPDATE by id                             |
| `db:delete`         | DELETE by id (reverses stock triggers)   |
| `db:query`          | SELECT-only raw SQL (for reports)        |
| `auth:login`        | scrypt verify, returns user + roles      |
| `auth:createUser`   | admin-only user provisioning             |
| `backup:export`     | save dialog → `.db` snapshot copy        |
| `backup:restore`    | open dialog → replace DB → relaunch      |
| `app:info`          | db path / version diagnostics            |

Security: `contextIsolation: true`, `nodeIntegration: false`. The renderer
only sees the small typed surface in `src/lib/clinic-bridge.ts`.

## Why nothing broke

- No existing file imports `clinic-bridge.ts` yet.
- IPC handlers are registered only inside Electron's `app.whenReady`; in
  the browser (Vite dev) the file is never loaded.
- Supabase client, hooks, routes, server functions — untouched.

## Phase B preview (next phase)

1. Add `src/lib/data-adapter.ts` that picks **clinic (Electron)** when
   `isElectron`, else **supabase**. Same async API for both.
2. Rewrite hooks (`use-settings`, `use-user-role`, `use-app-logo`,
   `use-*-presets`, etc.) to call the adapter.
3. Replace `supabase.from("X").select()` calls in route files one module
   at a time (patients → prescriptions → pharmacy → settings).
4. Replace `supabase.auth` with `clinic.auth.login` inside `src/routes/auth.tsx`.
5. Once every call site is migrated, drop `@supabase/supabase-js` and
   the Supabase env vars, and ship a fully offline build.

Each step in Phase B is independently shippable — the adapter keeps both
paths alive until every consumer is migrated.
