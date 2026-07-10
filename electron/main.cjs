// Electron main process for বিসমিল্লাহ হোমিও ফার্মেসী
// Loads the TanStack Start app in a desktop window.
const { app, BrowserWindow, Menu, shell } = require("electron");
const path = require("path");
const { spawn } = require("child_process");

const isDev = !app.isPackaged;
const DEV_URL = process.env.ELECTRON_START_URL || "http://localhost:8080";
const PROD_PORT = process.env.ELECTRON_PROD_PORT || "8080";

let mainWindow = null;
let serverProcess = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: "বিসমিল্লাহ হোমিও ফার্মেসী",
    icon: path.join(__dirname, "icon.png"),
    backgroundColor: "#0f172a",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // preload requires Node to load better-sqlite3-backed IPC
      preload: path.join(__dirname, "preload.cjs"),
    },
  });


  // Bengali-friendly menu
  const template = [
    {
      label: "ফাইল",
      submenu: [
        { label: "রিলোড", role: "reload" },
        { label: "প্রিন্ট", click: () => mainWindow?.webContents.print() },
        { type: "separator" },
        { label: "বাহির", role: "quit" },
      ],
    },
    {
      label: "দেখুন",
      submenu: [
        { label: "জুম ইন", role: "zoomIn" },
        { label: "জুম আউট", role: "zoomOut" },
        { label: "স্বাভাবিক", role: "resetZoom" },
        { type: "separator" },
        { label: "ফুল স্ক্রিন", role: "togglefullscreen" },
        { label: "ডেভ টুলস", role: "toggleDevTools" },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  const url = isDev ? DEV_URL : `http://localhost:${PROD_PORT}`;
  mainWindow.loadURL(url).catch((err) => {
    console.error("Failed to load URL:", err);
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function startProductionServer() {
  // In production, the nitro-built server bundle is shipped with the app
  // and started on a local port. The renderer loads it via http://localhost.
  const serverEntry = path.join(process.resourcesPath, "server", "index.mjs");
  serverProcess = spawn(process.execPath, [serverEntry], {
    env: { ...process.env, PORT: PROD_PORT, NODE_ENV: "production" },
    stdio: "inherit",
  });
  serverProcess.on("error", (err) => console.error("Server error:", err));
}

app.whenReady().then(() => {
  try {
    const ipc = require("./ipc.cjs");
    ipc.register();
  } catch (e) {
    console.error("[ipc] failed to register:", e);
  }
  if (!isDev) startProductionServer();
  // Give the server a moment to bind the port before loading the URL.
  setTimeout(createWindow, isDev ? 0 : 1500);
});


app.on("window-all-closed", () => {
  if (serverProcess) serverProcess.kill();
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
