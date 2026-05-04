const XLSX = require('xlsx');
const fs = require('fs');

function extractBetas(filePath, label) {
    const buf = fs.readFileSync(filePath);
    const wb = XLSX.read(buf, { type: 'buffer' });
    const sheet = wb.Sheets['Industry Averages'];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    
    // Find the header row (contains "Industry Name")
    let headerIdx = -1;
    for (let i = 0; i < 15; i++) {
        if (data[i] && data[i][0] && String(data[i][0]).includes('Industry')) {
            headerIdx = i;
            break;
        }
    }
    
    console.log(`\n===== ${label} =====`);
    console.log(`Header row index: ${headerIdx}`);
    console.log(`Headers: ${JSON.stringify(data[headerIdx])}`);
    console.log(`\nFirst 3 data rows:`);
    for (let i = headerIdx+1; i < headerIdx+4; i++) {
        console.log(JSON.stringify(data[i]));
    }
    
    // Extract: Industry, NumFirms, Beta, D/E, TaxRate, UnleveredBeta, CashFirmValue, UnleveredBetaCorrected
    const industries = [];
    for (let i = headerIdx + 1; i < data.length; i++) {
        const row = data[i];
        if (!row || !row[0] || String(row[0]).startsWith('Total Market')) continue;
        industries.push({
            industry: row[0],
            numFirms: row[1],
            beta: row[2],
            dERatio: row[3],
            effectiveTaxRate: row[4],
            unleveredBeta: row[5],
            cashFirmValue: row[6],
            unleveredBetaCorrected: row[7]
        });
    }
    
    console.log(`\nTotal industries: ${industries.length}`);
    return industries;
}

const us = extractBetas('beta_us.xls', 'US');
const global = extractBetas('beta_global.xls', 'Global');
const india = extractBetas('beta_india.xls', 'India');

// Build combined JSON for the tool
const betaData = {
    source: "Prof. Aswath Damodaran, NYU Stern School of Business",
    sourceUrl: "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/data.html",
    lastUpdated: "January 2026",
    updateFrequency: "Annually (first 2 weeks of January)",
    regions: {
        us: us,
        global: global,
        india: india
    }
};

fs.writeFileSync('beta-data.json', JSON.stringify(betaData, null, 2));
console.log('\n✅ Saved beta-data.json');
console.log(`US: ${us.length} industries, Global: ${global.length} industries, India: ${india.length} industries`);
