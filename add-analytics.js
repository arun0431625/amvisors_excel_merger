const fs = require('fs');
const path = require('path');

const dir = __dirname;
const analyticsTag = `
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-GB69F57CYJ"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-GB69F57CYJ');
</script>
`;

const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (!content.includes('G-GB69F57CYJ')) {
    content = content.replace(/<head>/i, `<head>\n${analyticsTag}`);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Added analytics tag to ${file}`);
  } else {
    console.log(`Analytics tag already exists in ${file}`);
  }
});
