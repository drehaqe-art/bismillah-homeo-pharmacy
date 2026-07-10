// Secure preload bridge. Exposes a minimal, typed surface to the renderer
// via window.clinic. NO direct Node / ipcRenderer access from React.
const { contextBridge, ipcRenderer } = require("electron");

const invoke = (ch, ...args) => ipcRenderer.invoke(ch, ...args);

contextBridge.exposeInMainWorld("clinic", {
  isElectron: true,
  db: {
    list:        (table, opts)        => invoke("db:list", table, opts),
    get:         (table, id, select)  => invoke("db:get", table, id, select),
    insert:      (table, row)         => invoke("db:insert", table, row),
    insertMany:  (table, rows)        => invoke("db:insertMany", table, rows),
    update:      (table, id, patch)   => invoke("db:update", table, id, patch),
    delete:      (table, id)          => invoke("db:delete", table, id),
    deleteWhere: (table, filter)      => invoke("db:deleteWhere", table, filter),
    query:       (sql, params)        => invoke("db:query", sql, params),
    count:       (table, opts)        => invoke("db:count", table, opts),
  },
  auth: {
    login:      (email, password) => invoke("auth:login", email, password),
    createUser: (payload)         => invoke("auth:createUser", payload),
  },
  backup: {
    export:  () => invoke("backup:export"),
    restore: () => invoke("backup:restore"),
  },
  access: {
    pick:    ()                 => invoke("access:pick"),
    preview: (filePath)         => invoke("access:preview", filePath),
    import:  (args)             => invoke("access:import", args),
    runs:    ()                 => invoke("access:runs"),
    // Subscribe to progress events. Returns unsubscribe().
    onProgress: (handler) => {
      const wrap = (_evt, payload) => handler(payload);
      ipcRenderer.on("access:progress", wrap);
      return () => ipcRenderer.removeListener("access:progress", wrap);
    },
  },
  print: {
    current: () => invoke("print:current"),
  },
  app: { info: () => invoke("app:info") },
});
