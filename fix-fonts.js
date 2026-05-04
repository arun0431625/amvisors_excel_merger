const fs = require('fs');
let html = fs.readFileSync('us-tax-calculator.html','utf8');

// Replace font import
html = html.replace(
  `<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">`,
  `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">`
);

// Replace all DM Sans → Inter
html = html.replaceAll("'DM Sans', sans-serif", "'Inter', sans-serif");
html = html.replaceAll("'DM Sans'", "'Inter'");

// Replace all DM Serif Display → Outfit
html = html.replaceAll("'DM Serif Display', serif", "'Outfit', sans-serif");
html = html.replaceAll("'DM Serif Display'", "'Outfit'");

fs.writeFileSync('us-tax-calculator.html', html);
console.log('US calculator fonts updated to Outfit + Inter!');
