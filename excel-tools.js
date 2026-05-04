// excel-tools.js
(function () {
    // Accordion Toggle Logic
    window.toggleTool = function(header) {
        const panel = header.nextElementSibling;
        if (panel.classList.contains('active')) {
            panel.classList.remove('active');
            header.querySelector('button').textContent = "Open Tool";
        } else {
            // Close others
            document.querySelectorAll('.tool-panel').forEach(p => {
                p.classList.remove('active');
                p.previousElementSibling.querySelector('button').textContent = "Open Tool";
            });
            panel.classList.add('active');
            header.querySelector('button').textContent = "Close Tool";
        }
    };

    function byId(id) {
        return document.getElementById(id);
    }

    function setStatus(node, message, tone) {
        node.className = "status-box";
        if (tone) {
            node.classList.add("status-" + tone);
        }
        node.textContent = message;
    }

    function resetBox(node) {
        node.classList.remove("hidden");
    }

    function hideBox(node) {
        node.classList.add("hidden");
    }

    function fileToWorkbook(file) {
        return new Promise(function (resolve, reject) {
            var reader = new FileReader();
            reader.onload = function (event) {
                try {
                    // Method 1: Standard ArrayBuffer parse
                    var workbook = XLSX.read(event.target.result, { type: "array", cellDates: true, dense: true });
                    resolve(workbook);
                } catch (error) {
                    // Method 2: HTML/Text Fallback for fake .xls files
                    var textReader = new FileReader();
                    textReader.onload = function(textEvent) {
                        try {
                            var text = textEvent.target.result;
                            if (text.toLowerCase().indexOf("<table") !== -1 || text.toLowerCase().indexOf("<html") !== -1) {
                                var parser = new DOMParser();
                                var doc = parser.parseFromString(text, "text/html");
                                var tables = doc.querySelectorAll("table");
                                if (tables.length > 0) {
                                    // Use first table, parse numbers as numbers
                                    var wbHTML = XLSX.utils.table_to_book(tables[0], { raw: true, dense: true });
                                    resolve(wbHTML);
                                    return;
                                }
                            }
                            var wbString = XLSX.read(text, { type: "string", cellDates: true, dense: true });
                            resolve(wbString);
                        } catch (fallbackError) {
                            reject(error); // Reject with original error
                        }
                    };
                    textReader.onerror = function() { reject(error); };
                    textReader.readAsText(file);
                }
            };
            reader.onerror = function () {
                reject(new Error("Unable to read file."));
            };
            reader.readAsArrayBuffer(file);
        });
    }

    function sheetToRows(workbook, sheetName) {
        var sheet = workbook.Sheets[sheetName];
        var rawRows = XLSX.utils.sheet_to_json(sheet, {
            defval: "",
            raw: true
        });

        var cleanedRows = [];
        var activeColumns = new Set();
        
        rawRows.forEach(function(row) {
            Object.keys(row).forEach(function(col) {
                var val = row[col];
                if (val !== undefined && val !== null && String(val).trim() !== "") {
                    activeColumns.add(col);
                }
            });
        });

        rawRows.forEach(function(row) {
            var isEmptyRow = true;
            var newRow = {};
            Object.keys(row).forEach(function(col) {
                if (activeColumns.has(col)) {
                    var val = row[col];
                    var cleanColName = String(col).trim();
                    newRow[cleanColName] = val;
                    if (val !== undefined && val !== null && String(val).trim() !== "") {
                        isEmptyRow = false;
                    }
                }
            });
            if (!isEmptyRow) {
                cleanedRows.push(newRow);
            }
        });

        return cleanedRows;
    }

    function rowsToTable(rows, limit) {
        if (!rows.length) {
            return "<p style='color: #888;'>No rows to preview.</p>";
        }

        var headers = Object.keys(rows[0]);
        var slice = rows.slice(0, limit || 10);
        var headHtml = headers.map(function (header) {
            return "<th>" + escapeHtml(header) + "</th>";
        }).join("");

        var bodyHtml = slice.map(function (row) {
            return "<tr>" + headers.map(function (header) {
                return "<td>" + escapeHtml(String(row[header] == null ? "" : row[header])) + "</td>";
            }).join("") + "</tr>";
        }).join("");

        return [
            "<div style='margin-bottom: 10px; font-size: 13px; color: #ccc;'>Previewing ",
            String(slice.length),
            " of ",
            String(rows.length),
            " rows</div>",
            "<div class=\"table-wrap\"><table><thead><tr>",
            headHtml,
            "</tr></thead><tbody>",
            bodyHtml,
            "</tbody></table></div>"
        ].join("");
    }

    function tableSection(title, rows) {
        return [
            "<section style='margin-bottom: 30px;'>",
            "<h4>", escapeHtml(title), " <span style='font-size:13px; color:#666; font-weight:normal;'>(" + String(rows.length) + " rows total)</span></h4>",
            rowsToTable(rows, 2),
            "</section>"
        ].join("");
    }

    function escapeHtml(value) {
        return value
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function triggerDownload(blob, fileName) {
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    function normalizeAmount(value) {
        var parsed = Number(String(value).replace(/,/g, "").trim());
        if (Number.isNaN(parsed)) {
            return "";
        }
        return Math.abs(parsed).toFixed(2);
    }

    function normalizeText(value) {
        return String(value == null ? "" : value).trim().toLowerCase().replace(/\s+/g, " ");
    }

    function normalizeDate(value) {
        if (!value) {
            return "";
        }

        var date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return normalizeText(value);
        }

        var month = String(date.getMonth() + 1).padStart(2, "0");
        var day = String(date.getDate()).padStart(2, "0");
        return [date.getFullYear(), month, day].join("-");
    }

    function downloadWorkbook(sheets, fileName) {
        var workbook = XLSX.utils.book_new();
        sheets.forEach(function (sheetInfo) {
            var sheet = XLSX.utils.json_to_sheet(sheetInfo.rows);
            XLSX.utils.book_append_sheet(workbook, sheet, sheetInfo.name);
        });
        var array = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        triggerDownload(new Blob([array], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), fileName);
    }

    function populateSelect(select, columns, includeBlank) {
        select.innerHTML = "";
        if (includeBlank) {
            var blankOption = document.createElement("option");
            blankOption.value = "";
            blankOption.textContent = "Optional";
            select.appendChild(blankOption);
        }
        columns.forEach(function (column) {
            var option = document.createElement("option");
            option.value = column;
            option.textContent = column;
            select.appendChild(option);
        });
    }

    // ============================================
    // COMBINE TOOL LOGIC
    // ============================================
    async function initCombineTool() {
        var input = byId("combine-files-input");
        var resetButton = byId("combine-reset");
        var status = byId("combine-status");
        var preview = byId("combine-preview");
        var download = byId("combine-download");
        var uploadLabel = byId("combine-file-name");

        var progressContainer = byId("combine-progress-container");
        var progressStatus = byId("combine-progress-status");
        var progressFill = byId("combine-progress-fill");
        var progressPercentage = byId("combine-progress-percentage");

        var statsText = byId("combine-stats-text");

        if (!input) return;

        // ---- Stats Functions ----
        async function fetchStats() {
            try {
                var res = await fetch('/api/stats');
                if (res.ok) {
                    var data = await res.json();
                    if (statsText) statsText.textContent = (data.totalUploaded || 0) + ' files merged into ' + (data.totalMerged || 0);
                } else { throw new Error('no api'); }
            } catch (e) {
                var up = localStorage.getItem('total_uploaded') || '0';
                var mg = localStorage.getItem('total_merged') || '0';
                if (statsText) statsText.textContent = up + ' files merged into ' + mg + ' (Local)';
            }
        }

        async function updateStatsCount(uploadedCount, mergedCount) {
            try {
                var res = await fetch('/api/stats', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filesUploaded: uploadedCount, filesMerged: mergedCount })
                });
                if (!res.ok) throw new Error('fail');
                fetchStats();
            } catch (e) {
                var up = parseInt(localStorage.getItem('total_uploaded') || '0') + uploadedCount;
                var mg = parseInt(localStorage.getItem('total_merged') || '0') + mergedCount;
                localStorage.setItem('total_uploaded', String(up));
                localStorage.setItem('total_merged', String(mg));
                fetchStats();
            }
        }

        fetchStats();

        // ---- UI Helpers ----
        function updateProgress(percent, text) {
            if (progressContainer) resetBox(progressContainer);
            if (progressFill) progressFill.style.width = percent + '%';
            if (progressPercentage) progressPercentage.textContent = percent + '%';
            if (progressStatus && text) progressStatus.textContent = text;
        }

        function resetUI() {
            input.value = "";
            uploadLabel.textContent = "Select Excel files (Auto-starts merge)";
            preview.innerHTML = "";
            download.innerHTML = "";
            hideBox(preview);
            hideBox(download);
            if (progressContainer) hideBox(progressContainer);
            setStatus(status, "Select at least 2 Excel files. Merging will start automatically.", "info");
        }

        // Read a single file as ArrayBuffer (async, non-blocking)
        function readFileAsBuffer(file) {
            return new Promise(function (resolve, reject) {
                var reader = new FileReader();
                reader.onload = function () { resolve(reader.result); };
                reader.onerror = function () { reject(new Error('Cannot read ' + file.name)); };
                reader.readAsArrayBuffer(file);
            });
        }

        resetButton.addEventListener("click", resetUI);

        // ---- Main Logic: Auto-trigger on file selection ----
        input.addEventListener("change", async function () {
            if (!input.files || input.files.length === 0) return;
            if (input.files.length < 2) {
                setStatus(status, "Please choose at least 2 Excel files to merge.", "error");
                return;
            }

            var totalFiles = input.files.length;
            uploadLabel.textContent = totalFiles + " files selected. Processing...";
            setStatus(status, "Processing in background. Page will NOT freeze.", "info");
            preview.innerHTML = "";
            download.innerHTML = "";
            hideBox(preview);
            hideBox(download);

            try {
                var worker = new Worker('excel-worker.js');

                worker.onmessage = function (e) {
                    var msg = e.data;
                    if (msg.type === 'progress') {
                        updateProgress(Math.min(95, msg.percent), msg.text);
                    } else if (msg.type === 'success') {
                        updateProgress(100, "Done!");

                        // Preview
                        var ph = '<div class="result-stack">';
                        ph += tableSection("Summary", msg.summaryRows);
                        if (msg.previewSheets && msg.previewSheets.length) {
                            msg.previewSheets.forEach(function (ps) {
                                ph += tableSection(ps.name + " (" + ps.totalRows + " rows)", ps.rows);
                            });
                        }
                        ph += '</div>';
                        preview.innerHTML = ph;
                        resetBox(preview);

                        // Downloads
                        var dh = '';
                        if (msg.wasSplit) {
                            dh += '<p style="font-size:13px;color:#888;margin-bottom:10px;">Large dataset split into ' + msg.results.length + ' files:</p>';
                        }
                        msg.results.forEach(function (r) {
                            var blob = new Blob([r.array], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
                            var url = URL.createObjectURL(blob);
                            dh += '<a href="' + url + '" download="' + r.name + '" class="btn-primary w-100" style="display:block;text-align:center;text-decoration:none;padding:12px 0;margin-bottom:8px;">⬇ ' + r.name + '</a>';
                        });
                        download.innerHTML = dh;
                        resetBox(download);

                        var totalRows = 0;
                        msg.summaryRows.forEach(function (r) { totalRows += r.Rows; });
                        setStatus(status, "✅ " + msg.filesProcessed + " files → " + msg.summaryRows.length + " sheets (" + totalRows + " rows). Ready!", "success");
                        uploadLabel.textContent = totalFiles + " files processed.";
                        updateStatsCount(msg.filesProcessed, 1);
                        worker.terminate();
                    } else if (msg.type === 'error') {
                        if (msg.error === 'DATASET_TOO_LARGE') {
                            setStatus(status, msg.details, "error");
                            download.innerHTML = `
                                <div style="background: rgba(255, 59, 48, 0.1); border: 1px solid #ff3b30; padding: 20px; border-radius: 12px; margin-top: 15px; text-align: center;">
                                    <h3 style="color: #ff3b30; margin-top: 0;">Dataset Too Large for Browser</h3>
                                    <p style="color: #d1d1d6; margin-bottom: 20px;">Rows > 50k. To merge this data into a single sheet without crashing your browser, install our Windows desktop app and run the merge locally.</p>
                                    <a href="https://raw.githubusercontent.com/arun0431625/amvisors_excel_merger/main/desktop-merger/Amvisors-Merge-Studio-Setup.exe" class="btn-primary" style="display: inline-block; text-decoration: none;">⬇ Download Amvisors Merge Studio</a>
                                </div>
                            `;
                            resetBox(download);
                        } else {
                            setStatus(status, msg.error, "error");
                        }
                        if (progressContainer) hideBox(progressContainer);
                        worker.terminate();
                    }
                };

                worker.onerror = function (err) {
                    setStatus(status, "Worker crashed: " + (err.message || "Unknown"), "error");
                    if (progressContainer) hideBox(progressContainer);
                    worker.terminate();
                };

                // Send init
                worker.postMessage({ type: 'init', totalFiles: totalFiles });

                // Send files ONE AT A TIME (prevents main thread OOM)
                for (var i = 0; i < totalFiles; i++) {
                    updateProgress(Math.floor(((i + 1) / totalFiles) * 25), "Reading file " + (i + 1) + "/" + totalFiles);
                    var buffer = await readFileAsBuffer(input.files[i]);
                    worker.postMessage(
                        { type: 'file', name: input.files[i].name, buffer: buffer, index: i },
                        [buffer]
                    );
                }

                // Tell worker to generate output
                updateProgress(25, "All files sent. Generating output...");
                worker.postMessage({ type: 'generate' });

            } catch (error) {
                preview.innerHTML = "";
                download.innerHTML = "";
                hideBox(preview);
                hideBox(download);
                if (progressContainer) hideBox(progressContainer);
                setStatus(status, error.message || "Failed.", "error");
            }
        });
    }

    // ============================================
    // RECONCILIATION TOOL LOGIC
    // ============================================
    async function initReconciliationTool() {
        var bankInput = byId("bank-file-input");
        var booksInput = byId("books-file-input");
        var mapping = byId("reco-mapping");
        var runButton = byId("reco-run");
        var resetButton = byId("reco-reset");
        var status = byId("reco-status");
        var summary = byId("reco-summary");
        var results = byId("reco-results");
        var download = byId("reco-download");
        
        var bankLabel = byId("bank-file-name");
        var booksLabel = byId("books-file-name");

        var bankRows = [];
        var booksRows = [];

        function resetRecoUi(message) {
            bankRows = [];
            booksRows = [];
            bankInput.value = "";
            booksInput.value = "";
            bankLabel.textContent = "Upload Bank Statement";
            booksLabel.textContent = "Upload Books Ledger";
            hideBox(mapping);
            summary.innerHTML = "";
            results.innerHTML = "";
            download.innerHTML = "";
            hideBox(summary);
            hideBox(results);
            hideBox(download);
            setStatus(status, message, "info");
        }

        async function loadFile(input, label) {
            if (!input.files || !input.files[0]) {
                return [];
            }
            var workbook = await fileToWorkbook(input.files[0]);
            var rows = sheetToRows(workbook, workbook.SheetNames[0]);
            if (!rows.length) {
                throw new Error(label + " file is empty.");
            }
            return rows;
        }

        async function prepareMappings() {
            if (this === bankInput && bankInput.files[0]) bankLabel.textContent = bankInput.files[0].name;
            if (this === booksInput && booksInput.files[0]) booksLabel.textContent = booksInput.files[0].name;

            if (!window.XLSX) {
                setStatus(status, "Excel library failed to load. Refresh the page and try again.", "error");
                return;
            }

            if (!bankInput.files[0] || !booksInput.files[0]) {
                // Wait for both files
                return;
            }

            try {
                setStatus(status, "Loading files and preparing column mapping...", "info");
                bankRows = await loadFile(bankInput, "Bank");
                booksRows = await loadFile(booksInput, "Books");

                var bankColumns = Object.keys(bankRows[0]);
                var booksColumns = Object.keys(booksRows[0]);

                populateSelect(byId("bank-amount"), bankColumns, false);
                populateSelect(byId("bank-date"), bankColumns, true);
                populateSelect(byId("bank-narration"), bankColumns, true);
                populateSelect(byId("books-amount"), booksColumns, false);
                populateSelect(byId("books-date"), booksColumns, true);
                populateSelect(byId("books-narration"), booksColumns, true);

                resetBox(mapping);
                setStatus(status, "Map the columns if needed, then run reconciliation.", "success");
            } catch (error) {
                setStatus(status, error.message || "Could not load reconciliation files.", "error");
            }
        }

        function buildKey(row, amountField, dateField, narrationField) {
            var amount = normalizeAmount(row[amountField]);
            if (!amount) return "";
            var key = "amt:" + amount;
            if (dateField) key += "|date:" + normalizeDate(row[dateField]);
            if (narrationField) key += "|narr:" + normalizeText(row[narrationField]);
            return key;
        }

        bankInput.addEventListener("change", prepareMappings);
        booksInput.addEventListener("change", prepareMappings);

        resetButton.addEventListener("click", function () {
            resetRecoUi("Upload bank and books files to begin reconciliation.");
        });

        runButton.addEventListener("click", function () {
            if (!bankRows.length || !booksRows.length) {
                setStatus(status, "Please upload both files first.", "error");
                return;
            }

            var bankAmount = byId("bank-amount").value;
            var bankDate = byId("bank-date").value;
            var bankNarration = byId("bank-narration").value;
            var booksAmount = byId("books-amount").value;
            var booksDate = byId("books-date").value;
            var booksNarration = byId("books-narration").value;

            if (!bankAmount || !booksAmount) {
                setStatus(status, "Amount columns are required for reconciliation.", "error");
                return;
            }

            try {
                var booksMap = new Map();
                var matched = [];
                var bankOnly = [];
                var booksOnly = [];

                booksRows.forEach(function (row, index) {
                    var key = buildKey(row, booksAmount, booksDate, booksNarration);
                    if (!booksMap.has(key)) booksMap.set(key, []);
                    booksMap.get(key).push({ row: row, index: index });
                });

                bankRows.forEach(function (bankRow) {
                    var key = buildKey(bankRow, bankAmount, bankDate, bankNarration);
                    var options = booksMap.get(key);

                    if (key && options && options.length) {
                        var matchedBook = options.shift();
                        matched.push(Object.assign({}, bankRow, matchedBook.row, { match_status: "Matched" }));
                    } else {
                        bankOnly.push(Object.assign({}, bankRow, { match_status: "Bank Only" }));
                    }
                });

                booksMap.forEach(function (entries) {
                    entries.forEach(function (entry) {
                        booksOnly.push(Object.assign({}, entry.row, { match_status: "Books Only" }));
                    });
                });

                summary.innerHTML = [
                    "<div class=\"summary-tile\"><strong>", String(matched.length), "</strong><span>Matched</span></div>",
                    "<div class=\"summary-tile\"><strong>", String(bankOnly.length), "</strong><span>Bank Only</span></div>",
                    "<div class=\"summary-tile\"><strong>", String(booksOnly.length), "</strong><span>Books Only</span></div>"
                ].join("");
                resetBox(summary);

                results.innerHTML = [
                    tableSection("Matched Entries", matched),
                    tableSection("Bank Only", bankOnly),
                    tableSection("Books Only", booksOnly)
                ].join("");
                resetBox(results);

                download.innerHTML = "<button class=\"btn-primary w-100\" type=\"button\" id=\"reco-download-button\">Download Reconciliation Excel</button>";
                resetBox(download);

                byId("reco-download-button").addEventListener("click", function () {
                    downloadWorkbook([
                        { name: "Matched", rows: matched },
                        { name: "Bank_Only", rows: bankOnly },
                        { name: "Books_Only", rows: booksOnly }
                    ], "bank_reconciliation.xlsx");
                });

                setStatus(status, "Reconciliation completed successfully.", "success");
            } catch (error) {
                setStatus(status, error.message || "Could not complete reconciliation.", "error");
            }
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        initCombineTool();
        initReconciliationTool();
    });
})();
