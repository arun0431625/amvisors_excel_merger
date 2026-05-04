const fs = require('fs');
const files = [
    'index.html', 'about.html', 'services.html', 'why-us.html', 'tools.html', 'blog.html', 
    'tax-calculator.html', 'us-tax-calculator.html', 'login.html'
];

files.forEach(file => {
    if (!fs.existsSync(file)) return;
    let content = fs.readFileSync(file, 'utf8');

    // Fix Privacy Policy
    content = content.replace(/<a href="#"[^>]*>Privacy Policy<\/a>/g, '<a href="privacy-policy.html">Privacy Policy</a>');
    
    // Fix Terms of Service
    content = content.replace(/<a href="#"[^>]*>Terms of Service<\/a>/g, '<a href="terms-of-service.html">Terms of Service</a>');
    
    // Fix logo in footer if it's #
    content = content.replace(/<footer>[\s\S]*?<a href="#" class="logo">/g, match => match.replace('href="#"', 'href="index.html"'));

    fs.writeFileSync(file, content);
    console.log(`Updated footer links in ${file}`);
});
