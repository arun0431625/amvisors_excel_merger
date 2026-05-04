const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const EXCEL_EXTENSIONS = new Set([".xlsx", ".xls", ".xlsm", ".xlsb"]);

function listExcelFiles(folderPath) {
    let entries;
    try {
        entries = fs.readdirSync(folderPath, { withFileTypes: true });
    } catch (error) {
        throw new Error(`Cannot read folder: ${error.message}`);
    }

    return entries
        .filter((entry) => entry.isFile() && EXCEL_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
        .map((entry) => path.join(folderPath, entry.name))
        .sort((left, right) => left.localeCompare(right));
}

function defaultFileName() {
    const now = new Date();
    const stamp = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
        String(now.getHours()).padStart(2, "0"),
        String(now.getMinutes()).padStart(2, "0"),
    ].join("");

    return `amvisors-merged-${stamp}.xlsx`;
}

function percent(current, total, base, span) {
    if (!total) return base + span;
    return Math.min(100, Math.round(base + (current / total) * span));
}

async function mergeExcelFolders(options = {}) {
    const inputFolder = (options.inputFolder || "").trim();
    const outputFolder = (options.outputFolder || inputFolder).trim();
    const outputFileName = (options.outputFileName || defaultFileName()).trim();
    const onProgress = typeof options.onProgress === "function" ? options.onProgress : () => {};

    if (!inputFolder) {
        throw new Error("Input folder is required.");
    }

    if (!fs.existsSync(inputFolder)) {
        throw new Error(`Input folder not found: ${inputFolder}`);
    }

    if (!fs.existsSync(outputFolder)) {
        fs.mkdirSync(outputFolder, { recursive: true });
    }

    const files = listExcelFiles(inputFolder);
    if (files.length < 2) {
        throw new Error(`Need at least 2 Excel files. Found: ${files.length}`);
    }

    const startedAt = Date.now();
    const sheetBuckets = {};
    const sheetOrder = [];
    let filesProcessed = 0;

    onProgress({
        stage: "scan",
        current: 0,
        total: files.length,
        percent: 4,
        message: `Found ${files.length} Excel files`,
    });

    for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
        const filePath = files[fileIndex];
        const fileName = path.basename(filePath);

        onProgress({
            stage: "read",
            current: fileIndex + 1,
            total: files.length,
            percent: percent(fileIndex + 1, files.length, 5, 45),
            message: `Reading ${fileName}`,
        });

        let workbook;
        try {
            workbook = XLSX.readFile(filePath, { cellDates: true, dense: true });
        } catch (error) {
            throw new Error(`Failed to read ${fileName}: ${error.message}`);
        }

        let addedFromFile = false;

        workbook.SheetNames.forEach((sheetName) => {
            const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "", raw: true });
            if (!rows.length) {
                return;
            }

            addedFromFile = true;

            if (!sheetBuckets[sheetName]) {
                sheetBuckets[sheetName] = { headers: null, data: [] };
                sheetOrder.push(sheetName);
            }

            const bucket = sheetBuckets[sheetName];
            if (!bucket.headers) {
                bucket.headers = [...Object.keys(rows[0]), "Source_File"];
            }

            rows.forEach((row) => {
                const rowValues = bucket.headers.map((header) => {
                    if (header === "Source_File") {
                        return fileName;
                    }
                    return row[header] != null ? row[header] : "";
                });
                bucket.data.push(rowValues);
            });
        });

        if (addedFromFile) {
            filesProcessed += 1;
        }
    }

    if (!sheetOrder.length) {
        throw new Error("No rows were found in the selected Excel files.");
    }

    const workbook = XLSX.utils.book_new();
    const summaryRows = [];
    let totalRows = 0;

    for (let sheetIndex = 0; sheetIndex < sheetOrder.length; sheetIndex += 1) {
        const sheetName = sheetOrder[sheetIndex];
        const bucket = sheetBuckets[sheetName];
        const rowCount = bucket.data.length;
        totalRows += rowCount;

        summaryRows.push({
            Sheet: sheetName,
            Rows: rowCount,
            Columns: bucket.headers.length - 1,
        });

        onProgress({
            stage: "build",
            current: sheetIndex + 1,
            total: sheetOrder.length,
            percent: percent(sheetIndex + 1, sheetOrder.length, 55, 30),
            message: `Building sheet ${sheetName}`,
        });

        const ws = XLSX.utils.aoa_to_sheet([bucket.headers, ...bucket.data], { dense: true });
        XLSX.utils.book_append_sheet(workbook, ws, sheetName.slice(0, 31));
    }

    const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

    const outputPath = path.join(outputFolder, outputFileName.endsWith(".xlsx") ? outputFileName : `${outputFileName}.xlsx`);

    onProgress({
        stage: "write",
        current: 1,
        total: 1,
        percent: 92,
        message: "Writing merged workbook",
    });

    XLSX.writeFile(workbook, outputPath);

    const elapsedMs = Date.now() - startedAt;
    const sizeBytes = fs.statSync(outputPath).size;

    onProgress({
        stage: "done",
        current: 1,
        total: 1,
        percent: 100,
        message: "Merge complete",
    });

    return {
        inputFolder,
        outputFolder,
        outputPath,
        outputFileName: path.basename(outputPath),
        filesFound: files.length,
        filesProcessed,
        sheetCount: sheetOrder.length,
        totalRows,
        sizeBytes,
        elapsedMs,
        summaryRows,
    };
}

module.exports = {
    defaultFileName,
    listExcelFiles,
    mergeExcelFolders,
};
