const fs = require('fs');
const files = [
    'index.html', 'about.html', 'services.html', 'why-us.html', 'tools.html', 'blog.html', 
    'tax-calculator.html', 'us-tax-calculator.html', 'login.html'
];

files.forEach(file => {
    if (!fs.existsSync(file)) return;
    let content = fs.readFileSync(file, 'utf8');

    // Fix "Learn more" links to point to services.html
    content = content.replace(/<a href="#" class="service-link">Learn more/g, '<a href="services.html" class="service-link">Learn more');
    
    // Fix navbar logo href="#"
    content = content.replace(/<a href="#" class="logo">Amvisors/g, '<a href="index.html" class="logo">Amvisors');

    fs.writeFileSync(file, content);
});
console.log('General navigation links fixed!');
