const fs = require('fs');
let html = fs.readFileSync('tax-calculator.html', 'utf8');

// 1. computeTax replacements
html = html.replace(/const NEW_SLABS = \[\[300000,0\].*?\];/, `const NEW_SLABS_24 = [[300000,0],[700000,0.05],[1000000,0.10],[1200000,0.15],[1500000,0.20],[Infinity,0.30]];\nconst NEW_SLABS_25 = [[400000,0],[800000,0.05],[1200000,0.10],[1600000,0.15],[2000000,0.20],[2400000,0.25],[Infinity,0.30]];`);

html = html.replace(/function computeTax\(inp, regime\) \{([\s\S]*?)  \}/, `function computeTax(inp, regime, fy) {
  const gross = inp.grossSalary + inp.otherIncome;
  if (regime === "old") {
    const std      = Math.min(50000, inp.grossSalary);
    const c80C     = Math.min(inp.d80C, 150000);
    const c80D     = Math.min(inp.d80D, 75000);
    const cHRA     = Math.min(inp.hra, inp.grossSalary * 0.4);
    const totalDed = std + c80C + c80D + cHRA + inp.lta + inp.otherDed;
    const taxable  = Math.max(0, gross - totalDed);
    let base = slabCalc(taxable, OLD_SLABS);
    const rebate = taxable <= 500000 ? base : 0;
    base = Math.max(0, base - rebate);
    const sc   = getSurcharge(base, taxable, false);
    const cess = (base + sc) * 0.04;
    const total= base + sc + cess;
    return { gross, taxable, base, rebate, sc, cess, total, totalDed, std, slabs: OLD_SLABS,
             monthly: Math.round(total / 12),
             effRate: gross > 0 ? (total / gross) * 100 : 0,
             inHand:  gross - total };
  } else {
    const isFy25  = fy === "fy2526";
    const std     = Math.min(75000, inp.grossSalary);
    const taxable = Math.max(0, gross - std);
    const slabs   = isFy25 ? NEW_SLABS_25 : NEW_SLABS_24;
    let base = slabCalc(taxable, slabs);
    const rebateLimit = isFy25 ? 1200000 : 700000;
    const rebate = taxable <= rebateLimit ? base : 0;
    base = Math.max(0, base - rebate);
    const sc   = getSurcharge(base, taxable, true);
    const cess = (base + sc) * 0.04;
    const total= base + sc + cess;
    return { gross, taxable, base, rebate, sc, cess, total, totalDed: std, std, slabs: slabs,
             monthly: Math.round(total / 12),
             effRate: gross > 0 ? (total / gross) * 100 : 0,
             inHand:  gross - total };
  }
}`);

// 2. App toggle and state
html = html.replace(/const \[slabSide, setSlabSide\] = useState\("new"\);/, `const [slabSide, setSlabSide] = useState("new");\n  const [fy, setFy] = useState("fy2526");`);

html = html.replace(/const oldR = useMemo\(\(\) => computeTax\(inp, "old"\), \[inp\]\);/, `const oldR = useMemo(() => computeTax(inp, "old", fy), [inp, fy]);`);
html = html.replace(/const newR = useMemo\(\(\) => computeTax\(inp, "new"\), \[inp\]\);/, `const newR = useMemo(() => computeTax(inp, "new", fy), [inp, fy]);`);

// 3. UI Changes for FY toggle
html = html.replace(/Old vs New Regime · FY 2024–25 \(AY 2025–26\) · India/, `Old vs New Regime · FY 2025–26 (New Rules) & FY 2024–25`);

html = html.replace(/<span style=\{\{ fontSize:10, background:C.goldFaint, color:C.gold,[\s\S]*?FY 2024–25<\/span>/, `<div style={{ display:"flex", background:C.border, borderRadius:20, padding:2 }}>
               <button onClick={() => setFy("fy2425")} style={{ fontSize:10, background:fy==="fy2425"?C.gold:"transparent", color:fy==="fy2425"?"#fff":C.muted, border:"none", padding:"4px 8px", borderRadius:20, fontWeight:700, cursor:"pointer", transition:"all 0.2s" }}>FY 24-25</button>
               <button onClick={() => setFy("fy2526")} style={{ fontSize:10, background:fy==="fy2526"?C.gold:"transparent", color:fy==="fy2526"?"#fff":C.muted, border:"none", padding:"4px 8px", borderRadius:20, fontWeight:700, cursor:"pointer", transition:"all 0.2s" }}>FY 25-26</button>
            </div>`);

html = html.replace(/FY 2024–25 · \{regime === "old" \? "With Deductions" : "Simplified Slabs"\}/g, `FY {fy === "fy2526" ? "2025–26" : "2024–25"} · {regime === "old" ? "With Deductions" : "Simplified Slabs"}`);

// 4. SlabTable
html = html.replace(/function SlabTable\(\{ taxable, regime \}\) \{([\s\S]*?)  return \(/, `function SlabTable({ taxable, regime, fy }) {
  const OLD = [[0,250000,0],[250000,500000,5],[500000,1000000,20],[1000000,Infinity,30]].map(([f,to,r])=>({f,to,r}));
  const NEW_24 = [[0,300000,0],[300000,700000,5],[700000,1000000,10],[1000000,1200000,15],[1200000,1500000,20],[1500000,Infinity,30]].map(([f,to,r])=>({f,to,r}));
  const NEW_25 = [[0,400000,0],[400000,800000,5],[800000,1200000,10],[1200000,1600000,15],[1600000,2000000,20],[2000000,2400000,25],[2400000,Infinity,30]].map(([f,to,r])=>({f,to,r}));
  const slabs = regime === "old" ? OLD : (fy === "fy2526" ? NEW_25 : NEW_24);
  const rateColor = r => r===0 ? C.green : r<=10 ? C.blue : r<=20 ? C.orange : C.red;
  return (`);

html = html.replace(/<SlabTable taxable=\{slabSide==="old" \? oldR.taxable : newR.taxable\} regime=\{slabSide\} \/>/, `<SlabTable taxable={slabSide==="old" ? oldR.taxable : newR.taxable} regime={slabSide} fy={fy} />`);

// 5. Reference Cards
html = html.replace(/\{ regime:"new", accent:C.gold, title:"New Regime Tax Slabs",[\s\S]*?note:"Rebate: full rebate if income ≤ ₹7L · Std. deduction ₹75,000" \}/, `{ regime:"new", accent:C.gold, title:\`New Regime Tax Slabs (\${fy === "fy2526" ? "FY 25-26" : "FY 24-25"})\`,
                    slabs: fy === "fy2526" 
                      ? [["Up to ₹4L","Nil"],["₹4L – ₹8L","5%"],["₹8L – ₹12L","10%"],["₹12L – ₹16L","15%"],["₹16L – ₹20L","20%"],["₹20L – ₹24L","25%"],["Above ₹24L","30%"]]
                      : [["Up to ₹3L","Nil"],["₹3L – ₹7L","5%"],["₹7L – ₹10L","10%"],["₹10L – ₹12L","15%"],["₹12L – ₹15L","20%"],["Above ₹15L","30%"]],
                    note:\`Rebate: full rebate if income ≤ \${fy === "fy2526" ? "₹12L" : "₹7L"} · Std. deduction ₹75,000\` }`);

fs.writeFileSync('tax-calculator.html', html);
console.log("Updated tax-calculator.html successfully!");
