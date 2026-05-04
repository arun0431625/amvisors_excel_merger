#!/usr/bin/env node

const fs = require("fs");
const readline = require("readline");
const { mergeExcelFolders } = require("./lib/merge-engine");

const color = {
    gold: (text) => `\x1b[33m${text}\x1b[0m`,
    green: (text) => `\x1b[32m${text}\x1b[0m`,
    cyan: (text) => `\x1b[36m${text}\x1b[0m`,
    red: (text) => `\x1b[31m${text}\x1b[0m`,
    dim: (text) => `\x1b[90m${text}\x1b[0m`,
    bold: (text) => `\x1b[1m${text}\x1b[0m`,
    white: (text) => `\x1b[37m${text}\x1b[0m`,
};

function showBanner() {
    console.log("");
    console.log(color.gold("  =============================================="));
    console.log(color.gold("  ||") + color.bold(color.gold("    AMVISORS EXCEL MERGER v2.0            ")) + color.gold("||"));
    console.log(color.gold("  ||") + color.dim("    Unlimited local merging for Windows     ") + color.gold("||"));
    console.log(color.gold("  =============================================="));
    console.log("");
}

function drawProgress(update) {
    const width = 30;
    const filled = Math.max(0, Math.min(width, Math.round((update.percent / 100) * width)));
    const bar = `${"#".repeat(filled)}${"-".repeat(width - filled)}`;
    process.stdout.write(`\r\x1b[K  [${color.cyan(bar)}] ${String(update.percent).padStart(3, " ")}%  ${color.dim(update.message)}`);
}

async function run(folderPath) {
    let lastStage = "";

    const result = await mergeExcelFolders({
        inputFolder: folderPath,
        onProgress(update) {
            drawProgress(update);
            if (update.stage === "build" && update.stage !== lastStage) {
                lastStage = update.stage;
            }
        },
    });

    process.stdout.write("\r\x1b[K");
    console.log("");
    console.log(color.green("  DONE"));
    console.log("");
    console.log(color.white("  Output: ") + color.bold(color.cyan(result.outputPath)));
    console.log(color.white("  Files:  ") + color.cyan(`${result.filesProcessed} of ${result.filesFound} files merged`));
    console.log(color.white("  Sheets: ") + color.cyan(String(result.sheetCount)));
    console.log(color.white("  Rows:   ") + color.cyan(result.totalRows.toLocaleString()));
    console.log(color.white("  Time:   ") + color.cyan(`${(result.elapsedMs / 1000).toFixed(1)} sec`));
    console.log("");
}

async function promptForFolder() {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((resolve) => {
        rl.question(color.white("  Enter folder path containing Excel files:\n  > "), (answer) => {
            rl.close();
            resolve(answer.trim().replace(/"/g, ""));
        });
    });
}

async function main() {
    showBanner();

    let folderPath = (process.argv[2] || "").trim().replace(/"/g, "");
    if (!folderPath) {
        folderPath = await promptForFolder();
    }

    if (!folderPath || !fs.existsSync(folderPath)) {
        console.log(color.red(`  Invalid folder path: ${folderPath || "(empty)"}`));
        process.exit(1);
    }

    try {
        await run(folderPath);
    } catch (error) {
        process.stdout.write("\r\x1b[K");
        console.log(color.red(`  ${error.message}`));
        process.exit(1);
    }
}

main();
