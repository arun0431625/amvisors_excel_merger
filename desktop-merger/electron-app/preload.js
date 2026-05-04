const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("amvisorsDesktop", {
    getDefaults: () => ipcRenderer.invoke("app:get-defaults"),
    selectFolder: (options) => ipcRenderer.invoke("dialog:select-folder", options),
    startMerge: (payload) => ipcRenderer.invoke("merge:start", payload),
    revealFile: (filePath) => ipcRenderer.invoke("shell:show-item", filePath),
    onMergeProgress: (callback) => {
        const listener = (_event, data) => callback(data);
        ipcRenderer.on("merge:progress", listener);
        return () => ipcRenderer.removeListener("merge:progress", listener);
    },
});
