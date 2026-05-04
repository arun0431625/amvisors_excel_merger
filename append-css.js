const fs = require('fs');
const css = `
/* =========================================
   SOFTWARE EXPERTISE SECTION
   ========================================= */
.software-expertise {
    background: var(--bg-main);
}

.software-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 30px;
    margin-top: 50px;
}

.software-card {
    background: var(--bg-light);
    border-radius: var(--border-radius-lg);
    padding: 40px;
    border: 1px solid rgba(11, 19, 43, 0.05);
    transition: var(--transition-smooth);
}

.software-card:hover {
    transform: translateY(-5px);
    box-shadow: var(--shadow-hover);
    border-color: var(--accent-color);
}

.software-type {
    font-size: 14px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--accent-color);
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 10px;
}

.software-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}

.software-list span {
    background: #fff;
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    color: var(--primary-color);
    box-shadow: 0 4px 10px rgba(0,0,0,0.02);
    border: 1px solid rgba(0,0,0,0.03);
    text-align: center;
}
`;

fs.appendFileSync('style.css', css);
console.log('CSS Appended Successfully');
