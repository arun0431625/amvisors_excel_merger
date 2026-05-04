const fs = require('fs');
const files = [
    'index.html', 'about.html', 'services.html', 'why-us.html', 'tools.html', 'blog.html', 
    'tax-calculator.html', 'us-tax-calculator.html', 'login.html', 'privacy-policy.html', 'terms-of-service.html', 'disclaimer.html'
];

files.forEach(file => {
    if (!fs.existsSync(file)) return;
    let content = fs.readFileSync(file, 'utf8');

    // Fix Disclaimer
    content = content.replace(/<a href="#"[^>]*>Disclaimer<\/a>/g, '<a href="disclaimer.html">Disclaimer</a>');
    
    // Also ensure the footer bottom has all three
    if (content.includes('footer-bottom')) {
        const legalLinks = '<a href="privacy-policy.html">Privacy Policy</a> | <a href="terms-of-service.html">Terms of Service</a> | <a href="disclaimer.html">Disclaimer</a>';
        content = content.replace(/<a href="privacy-policy\.html">Privacy Policy<\/a> \| <a href="terms-of-service\.html">Terms of Service<\/a>/g, legalLinks);
    }

    fs.writeFileSync(file, content);
});
console.log('Legal footer links unified!');
