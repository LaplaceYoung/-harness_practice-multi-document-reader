const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const fs = require("fs/promises");
const { constants: fsConstants } = require("fs");
const path = require("path");

const devServerUrl = process.env.VITE_DEV_SERVER_URL || "";

const MIME_TYPE_BY_EXT = {
  ".pdf": "application/pdf",
  ".epub": "application/epub+zip",
  ".mobi": "application/x-mobipocket-ebook",
  ".azw3": "application/vnd.amazon.ebook",
  ".fb2": "application/xml",
  ".cbz": "application/x-cbz",
  ".cbr": "application/x-cbr",
  ".xps": "application/vnd.ms-xpsdocument",
  ".djvu": "image/vnd.djvu",
  ".djv": "image/vnd.djvu",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".rtf": "application/rtf",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".odp": "application/vnd.oasis.opendocument.presentation",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
  ".ods": "application/vnd.oasis.opendocument.spreadsheet",
  ".md": "text/markdown",
  ".markdown": "text/markdown",
  ".txt": "text/plain",
  ".json": "application/json",
  ".toml": "application/toml",
  ".ini": "text/plain",
  ".properties": "text/plain",
  ".yaml": "application/yaml",
  ".yml": "application/yaml",
  ".html": "text/html",
  ".htm": "text/html",
  ".csv": "text/csv",
};

function guessMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPE_BY_EXT[ext] || "application/octet-stream";
}

function assertReadablePath(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("Invalid file path for recent reopen.");
  }
  return path.resolve(value);
}

async function loadDesktopFilePayload(rawPath) {
  const filePath = assertReadablePath(rawPath);

  try {
    await fs.access(filePath, fsConstants.R_OK);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error) {
      if (error.code === "ENOENT") {
        throw new Error(`Recent file does not exist: ${filePath}`);
      }
      if (error.code === "EACCES" || error.code === "EPERM") {
        throw new Error(`No permission to read recent file: ${filePath}`);
      }
    }
    throw new Error(`Unable to access recent file: ${filePath}`);
  }

  const stat = await fs.stat(filePath);
  if (!stat.isFile()) {
    throw new Error(`Recent path is not a file: ${filePath}`);
  }

  const buffer = await fs.readFile(filePath);
  return {
    name: path.basename(filePath),
    path: filePath,
    size: stat.size,
    lastModified: Math.trunc(stat.mtimeMs),
    mimeType: guessMimeType(filePath),
    bytes: Uint8Array.from(buffer),
  };
}

const OPEN_FILE_FILTERS = [
  {
    name: "Documents",
    extensions: [
      "pdf",
      "doc",
      "docx",
      "rtf",
      "ppt",
      "pptx",
      "odp",
      "xlsx",
      "xls",
      "ods",
      "csv",
      "tsv",
      "md",
      "markdown",
      "txt",
      "json",
      "toml",
      "yaml",
      "yml",
      "ini",
      "properties",
      "xml",
      "html",
      "htm",
      "epub",
      "mobi",
      "azw3",
      "fb2",
      "xps",
      "djvu",
      "djv",
      "cbz",
      "cbr",
    ],
  },
  {
    name: "All Files",
    extensions: ["*"],
  },
];

ipcMain.handle("desktop:reopenRecent", async (_event, rawPath) => {
  return loadDesktopFilePayload(rawPath);
});

ipcMain.handle("desktop:pickFiles", async () => {
  const focusedWindow = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0];
  const result = await dialog.showOpenDialog(focusedWindow, {
    title: "Open Files",
    properties: ["openFile", "multiSelections"],
    filters: OPEN_FILE_FILTERS,
  });

  if (result.canceled || !result.filePaths.length) {
    return [];
  }

  const loaded = [];
  for (const candidatePath of result.filePaths) {
    try {
      loaded.push(await loadDesktopFilePayload(candidatePath));
    } catch {
      // Skip unreadable paths and keep opening other files.
    }
  }

  if (!loaded.length) {
    throw new Error("No readable files selected.");
  }

  return loaded;
});

function createMainWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      plugins: true,
    },
  });

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    mainWindow.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
}

app.whenReady().then(() => {
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
