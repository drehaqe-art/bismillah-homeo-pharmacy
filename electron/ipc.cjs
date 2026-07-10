// IPC handlers — bridge between renderer (React) and SQLite.
// Channel naming: "db:<action>" / "auth:<action>" / "backup:<action>".
const { ipcMain, dialog, app, BrowserWindow } = require("electron");
const fs = require("fs");
const path = require("path");
const { getDb, dbPath, backup } = require("./db/index.cjs");
const repo = require("./db/repo.cjs");
const authSvc = require("./db/auth.cjs");
const accessImport = require("./db/access-import.cjs");

function register() {
  const ensure = () => { getDb(app); authSvc.ensureSeedAdmin(); };

  ipcMain.handle("db:list",        (_e, table, opts)            => { ensure(); return repo.list(table, opts); });
  ipcMain.handle("db:get",         (_e, table, id, select)      => { ensure(); return repo.get(table, id, select); });
  ipcMain.handle("db:insert",      (_e, table, row)             => { ensure(); return repo.insert(table, row); });
  ipcMain.handle("db:insertMany",  (_e, table, rows)            => { ensure(); return repo.insertMany(table, rows); });
  ipcMain.handle("db:update",      (_e, table, id, patch)       => { ensure(); return repo.update(table, id, patch); });
  ipcMain.handle("db:delete",      (_e, table, id)              => { ensure(); return repo.remove(table, id); });
  ipcMain.handle("db:deleteWhere", (_e, table, filter)          => { ensure(); return repo.removeWhere(table, filter); });
  ipcMain.handle("db:query",       (_e, sql, params)            => { ensure(); return repo.rawQuery(sql, params); });
  ipcMain.handle("db:count",       (_e, table, opts)            => { ensure(); return repo.count(table, opts); });

  ipcMain.handle("auth:login",      (_e, email, pw)  => { ensure(); return authSvc.login(email, pw); });
  ipcMain.handle("auth:createUser", (_e, payload)    => { ensure(); return authSvc.createUser(payload); });

  ipcMain.handle("backup:export", async () => {
    ensure();
    const res = await dialog.showSaveDialog({
      title: "ব্যাকআপ সংরক্ষণ",
      defaultPath: `clinic-backup-${new Date().toISOString().slice(0,10)}.db`,
      filters: [{ name: "SQLite", extensions: ["db"] }],
    });
    if (res.canceled || !res.filePath) return { ok: false };
    await backup(res.filePath);
    return { ok: true, path: res.filePath };
  });

  ipcMain.handle("backup:restore", async () => {
    const res = await dialog.showOpenDialog({
      title: "ব্যাকআপ পুনরুদ্ধার",
      properties: ["openFile"],
      filters: [{ name: "SQLite", extensions: ["db"] }],
    });
    if (res.canceled || !res.filePaths[0]) return { ok: false };
    const src = res.filePaths[0];
    const dst = dbPath();
    fs.copyFileSync(src, dst);
    app.relaunch(); app.exit(0);
    return { ok: true };
  });

  ipcMain.handle("app:info", () => ({
    dbPath: dbPath(),
    userData: app.getPath("userData"),
    version: app.getVersion(),
  }));

  ipcMain.handle("print:current", async (e) => {
    const win = BrowserWindow.fromWebContents(e.sender);
    if (!win) return { ok: false, error: "প্রিন্ট উইন্ডো পাওয়া যায়নি" };

    return await new Promise((resolve) => {
      try {
        win.webContents.print({ silent: false, printBackground: true }, (success, failureReason) => {
          if (success) {
            resolve({ ok: true });
            return;
          }
          if (failureReason && /cancel/i.test(failureReason)) {
            resolve({ ok: true, canceled: true });
            return;
          }
          resolve({ ok: false, error: failureReason || "প্রিন্ট চালু করা যায়নি" });
        });
      } catch (err) {
        resolve({ ok: false, error: err?.message || String(err) });
      }
    });
  });

  // ---------- Access migration ----------
  ipcMain.handle("access:pick", async () => {
    const res = await dialog.showOpenDialog({
      title: "MS Access ফাইল নির্বাচন",
      properties: ["openFile"],
      filters: [{ name: "MS Access", extensions: ["accdb", "mdb"] }],
    });
    if (res.canceled || !res.filePaths[0]) return { ok: false };
    return { ok: true, path: res.filePaths[0] };
  });
  ipcMain.handle("access:preview", async (_e, filePath) => {
    ensure();
    return { ok: true, tables: await accessImport.preview(filePath), defaults: accessImport.DEFAULT_PLAN };
  });
  ipcMain.handle("access:import", async (e, args) => {
    ensure();
    const sender = e.sender;
    const send = (evt) => { try { sender.send("access:progress", evt); } catch { /* sender gone */ } };
    try {
      const result = await accessImport.importAll({ ...args, onProgress: send });
      // Persist report next to the database for forensic archival.
      try {
        const dir = path.join(app.getPath("userData"), "migration-reports");
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, `${result.runId}.json`), JSON.stringify(result.report, null, 2));
        fs.writeFileSync(path.join(dir, `${result.runId}.log`),  result.log);
      } catch { /* non-fatal */ }
      return { ok: true, ...result };
    } catch (err) {
      send({ phase: "error", message: err.message });
      return { ok: false, error: err.message };
    }
  });
  ipcMain.handle("access:runs", () => {
    ensure();
    return repo.list("migration_runs", { orderBy: { col: "started_at", dir: "desc" }, limit: 25 });
  });
}

module.exports = { register };
