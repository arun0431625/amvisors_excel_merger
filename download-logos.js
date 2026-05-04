const https = require('https');
const fs = require('fs');
const path = require('path');

const logos = [
    { url: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Xero_logo.svg', name: 'xero.svg' },
    { url: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/QuickBooks_Logo.svg', name: 'quickbooks.svg' },
    { url: 'https://tallysolutions.com/wp-content/uploads/2020/08/Tally-Logo-1.png', name: 'tally.png' },
    { url: 'https://cleartax.in/s/img/cleartax-logo.svg', name: 'cleartax.svg' },
    { url: 'https://www.busy.in/images/logo.png', name: 'busy.png' }
];

const download = (url, dest) => {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`Failed to get '${url}' (${response.statusCode})`));
                return;
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close(resolve);
            });
        }).on('error', (err) => {
            fs.unlink(dest, () => reject(err));
        });
    });
};

async function main() {
    for (const logo of logos) {
        try {
            console.log(`Downloading ${logo.name}...`);
            await download(logo.url, path.join('images', logo.name));
            console.log(`Downloaded ${logo.name}`);
        } catch (err) {
            console.error(`Error downloading ${logo.name}: ${err.message}`);
        }
    }
}

main();
