const fs = require('fs');
let jsx = fs.readFileSync('D:/Arun/New folder/tax-calculator.jsx', 'utf8');

jsx = jsx.replace(
  'import { useState, useMemo } from "react";\r\nimport { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";',
  'const { useState, useMemo, useEffect } = React;\nconst { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } = Recharts;'
);

// Fallback regex replacement for different line endings
jsx = jsx.replace(
  /import \{ useState, useMemo \} from "react";[\s\S]*?from "recharts";/,
  'const { useState, useMemo, useEffect } = React;\nconst { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } = Recharts;'
);

jsx = jsx.replace(/const C = \{[\s\S]*?\};/, `const C = {
  bg:        "#050a17",
  surface:   "#0B132B",
  card:      "#1C2541",
  border:    "rgba(212,175,55,0.2)",
  gold:      "#D4AF37",
  goldLight: "#E5C07B",
  goldDim:   "rgba(212,175,55,0.5)",
  goldFaint: "rgba(212,175,55,0.05)",
  white:     "#F8F9FA",
  muted:     "#a0aabf",
  dimmed:    "#6C757D",
  green:     "#4cad7c",
  red:       "#c05050",
  blue:      "#5b7ec9",
  orange:    "#c47e3a",
  serif:    "'Outfit', sans-serif",
  sans:     "'Inter', sans-serif",
  mono:     "'JetBrains Mono', 'Courier New', monospace",
};`);

jsx = jsx.replace('export default function App', 'function App');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Advanced Income Tax Calculator | Amvisors</title>
    <!-- Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    
    <!-- React & Recharts -->
    <script src="https://unpkg.com/react@18/umd/react.production.min.js" crossorigin></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js" crossorigin></script>
    <script src="https://unpkg.com/prop-types/prop-types.min.js"></script>
    <script src="https://unpkg.com/recharts/umd/Recharts.js"></script>
    
    <!-- Babel -->
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    <style>
        body { margin: 0; padding: 0; background-color: #050a17; }
    </style>
</head>
<body>
    <div id="root"></div>
    <script type="text/babel">
${jsx}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
    </script>
</body>
</html>`;

fs.writeFileSync('tax-calculator.html', html);
console.log('tax-calculator.html generated successfully.');
