const path = require("path");
const { app, BrowserWindow, dialog, ipcMain, shell } = require("electron");
const { mergeExcelFolders, defaultFileName, listExcelFiles } = require("../lib/merge-engine");

let mainWindow = null;
const iconPath = path.join(__dirname, "..", "build-assets", "icon.ico");

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1180,
        height: 820,
        minWidth: 980,
        minHeight: 720,
        backgroundColor: "#f6f3ec",
        title: "Amvisors Merge Studio",
        autoHideMenuBar: true,
        icon: require("fs").existsSync(iconPath) ? iconPath : undefined,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    mainWindow.loadFile(path.join(__dirname, "renderer", "index.html"));
}

app.whenReady().then(() => {
    createWindow();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});

ipcMain.handle("app:get-defaults", () => {
    const documentsDir = app.getPath("documents");
    return {
        defaultOutputFolder: path.join(documentsDir, "Amvisors Merged Files"),
        defaultFileName: defaultFileName(),
        version: app.getVersion(),
    };
});

ipcMain.handle("dialog:select-folder", async (_event, options = {}) => {
    const result = await dialog.showOpenDialog({
        title: options.title || "Select folder",
        defaultPath: options.defaultPath || app.getPath("documents"),
        properties: ["openDirectory", "createDirectory"],
    });

    if (result.canceled || !result.filePaths.length) {
        return null;
    }

    const folderPath = result.filePaths[0];
    const fileCount = listExcelFiles(folderPath).length;
    return { folderPath, fileCount };
});

ipcMain.handle("merge:start", async (event, payload) => {
    const result = await mergeExcelFolders({
        inputFolder: payload.inputFolder,
        outputFolder: payload.outputFolder,
        outputFileName: payload.outputFileName,
        onProgress(update) {
            event.sender.send("merge:progress", update);
        },
    });

    return result;
});

ipcMain.handle("shell:show-item", async (_event, filePath) => {
    if (filePath) {
        shell.showItemInFolder(filePath);
    }
    return true;
});
