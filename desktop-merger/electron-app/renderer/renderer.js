const state = {
    inputFolder: "",
    outputFolder: "",
    outputPath: "",
    defaultsLoaded: false,
    unsubscribeProgress: null,
};

const refs = {
    appVersion: document.getElementById("app-version"),
    inputFolder: document.getElementById("input-folder"),
    outputFolder: document.getElementById("output-folder"),
    outputFileName: document.getElementById("output-file-name"),
    inputSummary: document.getElementById("input-summary"),
    progressMessage: document.getElementById("progress-message"),
    progressPercent: document.getElementById("progress-percent"),
    progressFill: document.getElementById("progress-fill"),
    statusBanner: document.getElementById("status-banner"),
    resultFiles: document.getElementById("result-files"),
    resultSheets: document.getElementById("result-sheets"),
    resultRows: document.getElementById("result-rows"),
    resultTime: document.getElementById("result-time"),
    pickInput: document.getElementById("pick-input"),
    pickOutput: document.getElementById("pick-output"),
    startMerge: document.getElementById("start-merge"),
    showOutput: document.getElementById("show-output"),
};

function setStatus(text, tone = "info") {
    refs.statusBanner.textContent = text;
    refs.statusBanner.className = `status-banner ${tone}`;
}

function setProgress(percent, message) {
    refs.progressFill.style.width = `${percent}%`;
    refs.progressPercent.textContent = `${percent}%`;
    refs.progressMessage.textContent = message;
}

function setBusy(isBusy) {
    refs.startMerge.disabled = isBusy;
    refs.pickInput.disabled = isBusy;
    refs.pickOutput.disabled = isBusy;
    refs.outputFileName.disabled = isBusy;
}

function formatPath(value, fallback) {
    return value || fallback;
}

function formatDuration(elapsedMs) {
    return `${(elapsedMs / 1000).toFixed(1)} sec`;
}

function syncUI() {
    refs.inputFolder.textContent = formatPath(state.inputFolder, "No folder selected yet.");
    refs.outputFolder.textContent = formatPath(state.outputFolder, "No output folder selected yet.");
    refs.showOutput.disabled = !state.outputPath;
}

async function loadDefaults() {
    const defaults = await window.amvisorsDesktop.getDefaults();
    state.outputFolder = defaults.defaultOutputFolder;
    refs.outputFileName.value = defaults.defaultFileName;
    refs.appVersion.textContent = `v${defaults.version}`;
    refs.outputFolder.textContent = defaults.defaultOutputFolder;
    refs.inputSummary.textContent = "Waiting for folder selection.";
    refs.defaultsLoaded = true;
    syncUI();
}

async function chooseFolder(kind) {
    const response = await window.amvisorsDesktop.selectFolder({
        title: kind === "input" ? "Choose the input folder" : "Choose the output folder",
        defaultPath: kind === "input" ? state.inputFolder || state.outputFolder : state.outputFolder || state.inputFolder,
    });

    if (!response) {
        return;
    }

    if (kind === "input") {
        state.inputFolder = response.folderPath;
        refs.inputSummary.textContent = `${response.fileCount} Excel files detected in selected folder.`;
        setStatus("Input folder selected. Choose output location or start merge.", "info");
    } else {
        state.outputFolder = response.folderPath;
        setStatus("Output folder updated.", "info");
    }

    syncUI();
}

async function startMerge() {
    if (!state.inputFolder) {
        setStatus("Please choose the input folder first.", "error");
        return;
    }

    const outputFileName = refs.outputFileName.value.trim();
    if (!outputFileName) {
        setStatus("Please enter an output file name.", "error");
        return;
    }

    setBusy(true);
    state.outputPath = "";
    setProgress(3, "Preparing merge job");
    setStatus("Merge running locally on this machine...", "info");

    try {
        const result = await window.amvisorsDesktop.startMerge({
            inputFolder: state.inputFolder,
            outputFolder: state.outputFolder,
            outputFileName,
        });

        state.outputPath = result.outputPath;
        refs.resultFiles.textContent = `${result.filesProcessed}/${result.filesFound}`;
        refs.resultSheets.textContent = String(result.sheetCount);
        refs.resultRows.textContent = result.totalRows.toLocaleString();
        refs.resultTime.textContent = formatDuration(result.elapsedMs);
        setProgress(100, "Merge complete");
        setStatus(`Done. Output saved to ${result.outputPath}`, "success");
        syncUI();
    } catch (error) {
        setStatus(error.message || "Merge failed.", "error");
        setProgress(0, "Ready to merge.");
    } finally {
        setBusy(false);
    }
}

async function revealOutput() {
    if (!state.outputPath) {
        return;
    }
    await window.amvisorsDesktop.revealFile(state.outputPath);
}

refs.pickInput.addEventListener("click", () => chooseFolder("input"));
refs.pickOutput.addEventListener("click", () => chooseFolder("output"));
refs.startMerge.addEventListener("click", startMerge);
refs.showOutput.addEventListener("click", revealOutput);

state.unsubscribeProgress = window.amvisorsDesktop.onMergeProgress((update) => {
    setProgress(update.percent, update.message);
});

loadDefaults().catch((error) => {
    setStatus(error.message || "Could not load app defaults.", "error");
});
