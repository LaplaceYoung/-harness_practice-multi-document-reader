const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("app", {
  desktop: {
    isAvailable: () => true,
    reopenRecent: (filePath) => ipcRenderer.invoke("desktop:reopenRecent", filePath),
    pickFiles: () => ipcRenderer.invoke("desktop:pickFiles"),
  },
});
