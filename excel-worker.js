importScripts('https://cdn.sheetjs.com/xlsx-0.20.0/package/dist/xlsx.full.min.js');

var sheetData = {};
var sheetOrder = [];
var totalFiles = 0;
var filesProcessed = 0;
var CHUNK = 80000;

self.addEventListener('message', function (e) {
    var msg = e.data;

    if (msg.type === 'init') {
        totalFiles = msg.totalFiles;
        sheetData = {};
        sheetOrder = [];
        filesProcessed = 0;
    }

    if (msg.type === 'file') {
        try {
            var wb;
            try {
                wb = XLSX.read(new Uint8Array(msg.buffer), { type: 'array', cellDates: true, dense: true });
            } catch (e1) {
                var dec = new TextDecoder('utf-8');
                wb = XLSX.read(dec.decode(new Uint8Array(msg.buffer)), { type: 'string', cellDates: true, dense: true });
            }

            var added = false;
            for (var s = 0; s < wb.SheetNames.length; s++) {
                var sn = wb.SheetNames[s];
                var rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { defval: '', raw: true });
                wb.Sheets[sn] = null;
                if (!rows.length) continue;
                added = true;

                if (!sheetData[sn]) {
                    sheetData[sn] = { headers: Object.keys(rows[0]).concat(['Source_File']), values: [] };
                    sheetOrder.push(sn);
                }
                var hdr = sheetData[sn].headers;
                for (var r = 0; r < rows.length; r++) {
                    var arr = [];
                    for (var c = 0; c < hdr.length; c++) {
                        arr.push(hdr[c] === 'Source_File' ? msg.name : (rows[r][hdr[c]] != null ? rows[r][hdr[c]] : ''));
                    }
                    sheetData[sn].values.push(arr);
                }
                rows = null;
            }
            wb = null;
            if (added) filesProcessed++;

            self.postMessage({
                type: 'progress',
                text: 'Parsed file ' + (msg.index + 1) + '/' + totalFiles + ': ' + msg.name,
                percent: Math.floor(((msg.index + 1) / totalFiles) * 50)
            });
        } catch (err) {
            self.postMessage({ type: 'progress', text: 'Skipped ' + msg.name + ': ' + err.message, percent: 0 });
        }
    }

    if (msg.type === 'generate') {
        try {
            if (!sheetOrder.length) {
                self.postMessage({ type: 'error', error: 'No data found.' });
                return;
            }

            var totalRows = 0;
            var summaryRows = [];
            var previewSheets = [];

            for (var i = 0; i < sheetOrder.length; i++) {
                var n = sheetOrder[i];
                var cnt = sheetData[n].values.length;
                totalRows += cnt;
                summaryRows.push({ Sheet: n, Rows: cnt });
                if (previewSheets.length < 2) {
                    var pRows = [];
                    for (var pr = 0; pr < Math.min(2, cnt); pr++) {
                        var pObj = {};
                        for (var pc = 0; pc < sheetData[n].headers.length; pc++) {
                            pObj[sheetData[n].headers[pc]] = sheetData[n].values[pr][pc];
                        }
                        pRows.push(pObj);
                    }
                    previewSheets.push({ name: n, totalRows: cnt, rows: pRows });
                }
            }

            var needsSplit = totalRows > 50000;
            var results = [];

            if (needsSplit) {
                // Reject large datasets in the browser, instruct to use desktop tool
                self.postMessage({ 
                    type: 'error', 
                    error: 'DATASET_TOO_LARGE',
                    details: 'Dataset contains ' + totalRows.toLocaleString() + ' rows. For datasets larger than 50,000 rows, please use our Desktop Merger Tool to ensure all data stays in a single sheet without crashing your browser.' 
                });
                return;
            }

            self.postMessage({ type: 'progress', text: 'Generating Excel...', percent: 60 });
            var wb2 = XLSX.utils.book_new();
            for (var si = 0; si < sheetOrder.length; si++) {
                var sd = sheetData[sheetOrder[si]];
                var aoa = [sd.headers].concat(sd.values);
                var ws = XLSX.utils.aoa_to_sheet(aoa, { dense: true });
                XLSX.utils.book_append_sheet(wb2, ws, sheetOrder[si].slice(0, 31));
                aoa = null;
            }
            var sumWs = XLSX.utils.json_to_sheet(summaryRows, { dense: true });
            XLSX.utils.book_append_sheet(wb2, sumWs, 'Summary');
            self.postMessage({ type: 'progress', text: 'Writing file...', percent: 80 });
            var arr = XLSX.write(wb2, { bookType: 'xlsx', type: 'array' });
            wb2 = null;
            results.push({ name: 'merged_all_sheets.xlsx', array: arr });

            sheetData = null;

            self.postMessage({
                type: 'success',
                results: results,
                filesProcessed: filesProcessed,
                summaryRows: summaryRows,
                previewSheets: previewSheets,
                wasSplit: false
            });
        } catch (err) {
            self.postMessage({ type: 'error', error: err.message || 'Generation failed' });
        }
    }
});
