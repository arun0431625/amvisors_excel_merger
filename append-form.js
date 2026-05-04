const fs = require('fs');
const js = `
// 9. Consultation Form Logic (Mailto Redirection)
const consultForm = document.getElementById('consultation-form');
if (consultForm) {
    consultForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('form-name').value;
        const email = document.getElementById('form-email').value;
        const service = document.getElementById('form-service').value;
        const message = document.getElementById('form-message').value;
        
        const adminEmail = 'amvisors@gmail.com';
        const subject = encodeURIComponent(\`New Consultation Request: \${service} - \${name}\`);
        const body = encodeURIComponent(
            \`Hello Amvisors Team,\\n\\n\` +
            \`You have a new consultation request:\\n\\n\` +
            \`Name: \${name}\\n\` +
            \`Email: \${email}\\n\` +
            \`Service: \${service}\\n\\n\` +
            \`Message:\\n\${message}\\n\\n\` +
            \`--\\nSent from Amvisors Website\`
        );
        
        // Open default email client
        window.location.href = \`mailto:\${adminEmail}?subject=\${subject}&body=\${body}\`;
        
        alert('Opening your email client to send the request. Please hit "Send" in the window that opens.');
    });
}
`;

fs.appendFileSync('script.js', js);
console.log('Form Logic Appended Successfully');
