const fs = require('fs');
const path = require('path');

const dir = __dirname;
const metaTag = '<meta name="google-site-verification" content="GITrhMttneRnmISANR-IBpo9cJwRgxJzVGfin6anATw" />';

const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (!content.includes('google-site-verification')) {
    // Insert just after <head>
    content = content.replace(/<head>/i, `<head>\n    ${metaTag}`);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Added meta tag to ${file}`);
  } else {
    console.log(`Meta tag already exists in ${file}`);
  }
});
