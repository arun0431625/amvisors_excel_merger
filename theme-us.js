const fs = require('fs');
let html = fs.readFileSync('us-tax-calculator.html','utf8');

// Theme conversion: dark theme → Amvisors light theme
const replacements = [
  // CSS variables
  ['--bg: #0b0e14;', '--bg: #FAFBFD;'],
  ['--surface: #12151e;', '--surface: #FFFFFF;'],
  ['--surface2: #1a1e2a;', '--surface2: #F4F5F8;'],
  ['--border: #252a38;', '--border: rgba(11,19,43,0.1);'],
  ['--accent: #4f9cf9;', '--accent: #0B132B;'],
  ['--accent2: #38c98e;', '--accent2: #D4AF37;'],
  ['--gold: #d4a843;', '--gold: #D4AF37;'],
  ['--text: #e8eaf0;', '--text: #0B132B;'],
  ['--muted: #7a809a;', '--muted: #6B7280;'],
  ['--danger: #e05c5c;', '--danger: #DC2626;'],
  ['--bracket-colors: #4f9cf9, #38c98e, #f9a94f, #d4a843, #b06ce0, #e05c5c, #f95f5f;', '--bracket-colors: #0B132B, #D4AF37, #2563EB, #059669, #7C3AED, #DC2626, #EA580C;'],

  // Nav background
  ['background: rgba(11,14,20,0.95);', 'background: rgba(255,255,255,0.97);'],
  
  // Hero gradient
  ['background: radial-gradient(ellipse 800px 400px at 50% 0%, rgba(79,156,249,0.08) 0%, transparent 70%);', 'background: radial-gradient(ellipse 800px 400px at 50% 0%, rgba(212,175,55,0.06) 0%, transparent 70%);'],
  
  // Hero badge colors
  ["background: rgba(79,156,249,0.1);", "background: rgba(212,175,55,0.1);"],
  ["border: 1px solid rgba(79,156,249,0.25);", "border: 1px solid rgba(212,175,55,0.3);"],
  ["color: var(--accent);", "color: var(--gold);"],
  
  // Button colors
  ["background: var(--accent);", "background: #0B132B;"],
  [".calc-btn:hover { background: #3a8be8;", ".calc-btn:hover { background: #1a2444;"],
  ["box-shadow: 0 8px 24px rgba(79,156,249,0.3);", "box-shadow: 0 8px 24px rgba(11,19,43,0.2);"],
  
  // Active filing btn
  ["border-color: var(--accent);\n    background: rgba(79,156,249,0.12);\n    color: var(--accent);", "border-color: var(--gold);\n    background: rgba(212,175,55,0.1);\n    color: #0B132B;"],
  
  // Active toggle btn
  ["border-color: var(--accent2);\n    background: rgba(56,201,142,0.1);\n    color: var(--accent2);", "border-color: var(--gold);\n    background: rgba(212,175,55,0.1);\n    color: #0B132B;"],
  
  // Focus state
  ["border-color: var(--accent);\n    background: rgba(79,156,249,0.04);", "border-color: var(--gold);\n    background: rgba(212,175,55,0.04);"],
  
  // Info tip
  ["background: rgba(79,156,249,0.06);\n    border: 1px solid rgba(79,156,249,0.18);", "background: rgba(212,175,55,0.06);\n    border: 1px solid rgba(212,175,55,0.2);"],
  [".info-tip strong { color: var(--accent); }", ".info-tip strong { color: #0B132B; font-weight:700; }"],
  
  // Summary box gradient
  ["background: linear-gradient(135deg, rgba(79,156,249,0.08), rgba(56,201,142,0.06));", "background: linear-gradient(135deg, rgba(11,19,43,0.04), rgba(212,175,55,0.06));"],
  ["border: 1px solid rgba(79,156,249,0.2);", "border: 1px solid rgba(212,175,55,0.25);"],
  
  // Summary total
  [".summary-total { font-family: 'DM Serif Display', serif; font-size: 36px; color: var(--accent);", ".summary-total { font-family: 'DM Serif Display', serif; font-size: 36px; color: #0B132B;"],
  [".take-home-value { font-family: 'DM Serif Display', serif; font-size: 22px; color: var(--accent2);", ".take-home-value { font-family: 'DM Serif Display', serif; font-size: 22px; color: #D4AF37;"],
  ["border-top: 1px solid rgba(79,156,249,0.2);", "border-top: 1px solid rgba(11,19,43,0.1);"],
  
  // Stat box accents
  [".stat-box.blue::before { background: var(--accent); }", ".stat-box.blue::before { background: #0B132B; }"],
  [".stat-box.green::before { background: var(--accent2); }", ".stat-box.green::before { background: #D4AF37; }"],
  [".stat-box.gold::before { background: var(--gold); }", ".stat-box.gold::before { background: #2563EB; }"],
  
  // CTA button
  ["background: var(--accent2);", "background: #D4AF37;"],
  ["color: #0b0e14;", "color: #fff;"],
  [".cta-btn:hover { background: #2db87c;", ".cta-btn:hover { background: #C09B30;"],
  
  // Print override
  ["body { background: white; color: black; }", "body { background: white; color: black; }"],
  
  // Bracket colors in JS
  ["const BRACKET_COLORS = ['#4f9cf9','#38c98e','#f9a94f','#d4a843','#b06ce0','#e05c5c','#f95f5f'];", "const BRACKET_COLORS = ['#0B132B','#D4AF37','#2563EB','#059669','#7C3AED','#DC2626','#EA580C'];"],
  
  // Nav brand dot color  
  ['.nav-brand span { color: var(--accent); }', '.nav-brand span { color: var(--gold); }'],
  
  // Hero h1 em
  ['.hero h1 em { font-style: italic; color: var(--accent); }', '.hero h1 em { font-style: italic; color: var(--gold); }'],
  
  // Filing btn hover
  ['.filing-btn:hover { border-color: var(--accent); color: var(--text); }', '.filing-btn:hover { border-color: var(--gold); color: var(--text); }'],
  
  // Print btn hover
  ['.print-btn:hover { border-color: var(--accent); color: var(--text); }', '.print-btn:hover { border-color: var(--gold); color: var(--text); }'],
  
  // Section label color
  ["color: var(--accent);\n    margin-bottom: 12px;", "color: #D4AF37;\n    margin-bottom: 12px;"],
  
  // Table border
  ["border-top: 2px solid var(--accent);", "border-top: 2px solid #0B132B;"],
];

for (const [from, to] of replacements) {
  if (html.includes(from)) {
    html = html.replace(from, to);
  }
}

// Fix the title
html = html.replace('<title>US Federal Tax Calculator 2026 | Amvisors</title>', '<title>US Federal Tax Calculator 2026 | Amvisors</title>');

fs.writeFileSync('us-tax-calculator.html', html);
console.log('US calculator themed successfully!');
