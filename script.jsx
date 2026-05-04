
const { useState, useMemo, useEffect } = React;
const { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } = Recharts;

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   AMVISORS COLOUR TOKENS
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const C = {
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
};

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   TAX LOGIC  (FY 2024-25)
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function slabCalc(income, slabs) {
  let tax = 0, prev = 0;
  for (const [lim, rate] of slabs) {
    if (income <= prev) break;
    tax += (Math.min(income, lim) - prev) * rate;
    prev = lim;
  }
  return tax;
}

const OLD_SLABS = [[250000,0],[500000,0.05],[1000000,0.20],[Infinity,0.30]];
const NEW_SLABS = [[300000,0],[700000,0.05],[1000000,0.10],[1200000,0.15],[1500000,0.20],[Infinity,0.30]];

function getSurcharge(tax, income, isNew) {
  let r = 0;
  if (income > 50000000)      r = isNew ? 0.25 : 0.37;
  else if (income > 20000000) r = 0.25;
  else if (income > 10000000) r = 0.15;
  else if (income > 5000000)  r = 0.10;
  return tax * r;
}

function computeTax(inp, regime) {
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
    return { gross, taxable, base, rebate, sc, cess, total, totalDed, std,
             monthly: Math.round(total / 12),
             effRate: gross > 0 ? (total / gross) * 100 : 0,
             inHand:  gross - total };
  } else {
    const std     = Math.min(75000, inp.grossSalary);
    const taxable = Math.max(0, gross - std);
    let base = slabCalc(taxable, NEW_SLABS);
    const rebate = taxable <= 700000 ? base : 0;
    base = Math.max(0, base - rebate);
    const sc   = getSurcharge(base, taxable, true);
    const cess = (base + sc) * 0.04;
    const total= base + sc + cess;
    return { gross, taxable, base, rebate, sc, cess, total, totalDed: std, std,
             monthly: Math.round(total / 12),
             effRate: gross > 0 ? (total / gross) * 100 : 0,
             inHand:  gross - total };
  }
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   HELPERS
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const fmt  = n => "â‚¹" + Math.round(n).toLocaleString("en-IN");
const fmtL = n => n >= 100000 ? (n/100000).toFixed(1)+"L" : (n/1000).toFixed(0)+"K";
const pct  = n => n.toFixed(2) + "%";

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   INPUT FIELD
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function Field({ label, value, onChange, hint, max }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display:"block", fontSize:10, fontWeight:700, letterSpacing:"0.1em",
        color: focused ? C.goldLight : C.muted, textTransform:"uppercase", marginBottom:5,
        fontFamily: C.sans, transition:"color 0.2s" }}>
        {label}
        {max && <span style={{ color:C.dimmed, fontWeight:400, textTransform:"none" }}> Â· max {fmt(max)}</span>}
      </label>
      <div style={{ position:"relative" }}>
        <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)",
          color: focused ? C.gold : C.muted, fontWeight:700, fontSize:14, transition:"color 0.2s" }}>â‚¹</span>
        <input type="number" value={value || ""} onChange={e => onChange(Number(e.target.value))}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} placeholder="0"
          style={{ width:"100%", padding:"10px 12px 10px 28px",
            background: focused ? "#0e0e1e" : C.surface,
            border: `1.5px solid ${focused ? C.gold : C.border}`,
            borderRadius: 8, color: C.white, fontSize: 13, fontFamily: C.mono,
            outline: "none", transition: "all 0.2s" }} />
      </div>
      {hint && <p style={{ margin:"3px 0 0", fontSize:10, color:C.dimmed, fontFamily:C.sans }}>{hint}</p>}
    </div>
  );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   DIVIDER
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const Divider = ({ label }) => (
  <div style={{ display:"flex", alignItems:"center", gap:8, margin:"18px 0 14px" }}>
    <div style={{ flex:1, height:1, background:`linear-gradient(to right, transparent, ${C.goldDim})` }} />
    <span style={{ fontSize:9, fontWeight:700, letterSpacing:"0.14em", color:C.goldDim,
      textTransform:"uppercase", fontFamily:C.sans, whiteSpace:"nowrap" }}>{label}</span>
    <div style={{ flex:1, height:1, background:`linear-gradient(to left, transparent, ${C.goldDim})` }} />
  </div>
);

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   REGIME CARD  (Compare tab)
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function RegimeCard({ result, regime, isBetter }) {
  const rows = [
    { l:"Gross Income",          v:result.gross,               color:C.muted },
    { l:"(âˆ’) Total Deductions",  v:result.totalDed,            color:C.blue,  neg:true },
    { l:"Net Taxable Income",    v:result.taxable,             color:C.white, bold:true },
    { l:"Income Tax (Slabs)",    v:result.base + result.rebate,color:C.orange },
    { l:"(âˆ’) Rebate u/s 87A",   v:result.rebate,              color:C.green, neg:true },
    { l:"Surcharge",             v:result.sc,                  color:C.orange },
    { l:"Cess @ 4%",             v:result.cess,                color:C.orange },
    { l:"Net Tax Payable",       v:result.total,               color: isBetter ? C.green : C.red, bold:true, big:true },
  ];
  const accent = regime === "old" ? C.blue : C.gold;
  return (
    <div style={{ flex:1, minWidth:0, borderRadius:14, overflow:"hidden",
      border:`1.5px solid ${isBetter ? C.goldDim : C.border}`,
      background: C.card, position:"relative" }}>

      {/* top accent line */}
      <div style={{ height:2, background: isBetter
        ? `linear-gradient(to right, transparent, ${C.gold}, transparent)`
        : `linear-gradient(to right, transparent, ${C.border}, transparent)` }} />

      {/* Header */}
      <div style={{ padding:"16px 20px 14px", borderBottom:`1px solid ${C.border}`,
        display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <p style={{ fontSize:12, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase",
            fontFamily:C.sans, color: accent, margin:0 }}>
            {regime === "old" ? "Old Regime" : "New Regime"}
          </p>
          <p style={{ margin:"2px 0 0", fontSize:10, color:C.muted, fontFamily:C.sans }}>
            FY 2024â€“25 Â· {regime === "old" ? "With Deductions" : "Simplified Slabs"}
          </p>
        </div>
        {isBetter && (
          <span style={{ fontSize:9, fontWeight:800, letterSpacing:"0.1em", textTransform:"uppercase",
            background:C.gold, color:"#06050a", padding:"3px 10px", borderRadius:20, fontFamily:C.sans }}>
            âœ¦ Best Choice
          </span>
        )}
      </div>

      {/* Rows */}
      <div style={{ padding:"14px 20px" }}>
        {rows.map(({ l, v, color, bold, big, neg }) => (
          <div key={l} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
            marginBottom: big ? 0 : 9,
            paddingTop: big ? 12 : 0,
            borderTop: big ? `1px solid ${C.border}` : "none" }}>
            <span style={{ fontSize: big?12:11, color: bold ? C.white : C.muted,
              fontFamily:C.sans, fontWeight: bold ? 600 : 400 }}>{l}</span>
            <span style={{ fontSize: big?15:12, fontFamily:C.mono,
              color, fontWeight: bold ? 700 : 500 }}>
              {neg && v > 0 ? "âˆ’" : ""}{fmt(v)}
            </span>
          </div>
        ))}

        {/* Mini stats row */}
        <div style={{ display:"flex", gap:8, marginTop:14 }}>
          {[
            { l:"Eff. Rate", v:pct(result.effRate),  c:C.gold   },
            { l:"Monthly TDS",v:fmt(result.monthly), c:C.orange },
            { l:"In-Hand",   v:fmt(result.inHand),   c:C.green  },
          ].map(({ l, v, c }) => (
            <div key={l} style={{ flex:1, background:C.surface, borderRadius:8,
              padding:"8px 8px", border:`1px solid ${C.border}`, minWidth:0 }}>
              <p style={{ margin:0, fontSize:8, color:C.muted, fontFamily:C.sans, fontWeight:700,
                letterSpacing:"0.06em", textTransform:"uppercase" }}>{l}</p>
              <p style={{ margin:"3px 0 0", fontSize:10, color:c, fontFamily:C.mono,
                fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   SLAB TABLE
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function SlabTable({ taxable, regime }) {
  const OLD = [{f:0,to:250000,r:0},{f:250000,to:500000,r:5},{f:500000,to:1000000,r:20},{f:1000000,to:Infinity,r:30}];
  const NEW  = [{f:0,to:300000,r:0},{f:300000,to:700000,r:5},{f:700000,to:1000000,r:10},{f:1000000,to:1200000,r:15},{f:1200000,to:1500000,r:20},{f:1500000,to:Infinity,r:30}];
  const slabs = regime === "old" ? OLD : NEW;
  const rateColor = r => r===0 ? C.green : r<=10 ? C.blue : r<=20 ? C.orange : C.red;
  return (
    <div style={{ overflowX:"auto" }}>
      <table style={{ width:"100%", borderCollapse:"collapse", fontFamily:C.sans, fontSize:11 }}>
        <thead>
          <tr style={{ background:C.surface }}>
            {["Income Slab","Rate","Amount in Slab","Tax"].map((h,i) => (
              <th key={h} style={{ padding:"9px 14px", textAlign:i===0?"left":"right",
                color:C.muted, fontWeight:700, letterSpacing:"0.07em",
                textTransform:"uppercase", fontSize:9, borderBottom:`1px solid ${C.border}` }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {slabs.map(({ f, to, r }, i) => {
            const amt  = Math.max(0, Math.min(taxable, to===Infinity?taxable:to) - f);
            const tax  = amt * (r / 100);
            const active = taxable > f;
            return (
              <tr key={i} style={{ background: active ? (i%2===0 ? C.card : C.surface) : C.bg,
                opacity: active ? 1 : 0.35, transition:"opacity 0.2s" }}>
                <td style={{ padding:"8px 14px", color:C.muted, fontFamily:C.sans }}>
                  {fmt(f)} â€“ {to===Infinity ? "Above" : fmt(to)}
                </td>
                <td style={{ padding:"8px 14px", textAlign:"right",
                  color:rateColor(r), fontWeight:700, fontFamily:C.mono }}>{r}%</td>
                <td style={{ padding:"8px 14px", textAlign:"right",
                  color:C.white, fontFamily:C.mono }}>{fmt(amt)}</td>
                <td style={{ padding:"8px 14px", textAlign:"right",
                  color:C.gold, fontFamily:C.mono, fontWeight:600 }}>{fmt(tax)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   CHART TOOLTIP
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:8,
      padding:"10px 14px", fontFamily:C.sans }}>
      <p style={{ margin:"0 0 6px", fontSize:11, color:C.muted }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ margin:"2px 0", fontSize:12, fontWeight:700,
          color:p.fill, fontFamily:C.mono }}>{p.name}: {fmt(p.value)}</p>
      ))}
    </div>
  );
};

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   MAIN APP
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function App() {
  const [inp, setInp] = useState({
    grossSalary: 1200000, otherIncome: 0,
    d80C: 150000, d80D: 25000, hra: 120000, lta: 20000, otherDed: 0,
  });
  const [tab, setTab]           = useState("compare");
  const [slabSide, setSlabSide] = useState("new");

  const set = k => v => setInp(p => ({ ...p, [k]: v }));

  const oldR = useMemo(() => computeTax(inp, "old"), [inp]);
  const newR = useMemo(() => computeTax(inp, "new"), [inp]);

  const oldBetter = oldR.total < newR.total;
  const saving    = Math.abs(newR.total - oldR.total);

  const barData = [
    { name:"Gross Income",   old:oldR.gross,   new:newR.gross   },
    { name:"Taxable Income", old:oldR.taxable, new:newR.taxable },
    { name:"Total Tax",      old:oldR.total,   new:newR.total   },
    { name:"In-Hand",        old:oldR.inHand,  new:newR.inHand  },
  ];
  const pieOld = [
    { name:"Tax Paid", value:Math.round(oldR.total),  fill:C.red   },
    { name:"In-Hand",  value:Math.round(oldR.inHand), fill:C.green },
  ];
  const pieNew = [
    { name:"Tax Paid", value:Math.round(newR.total),  fill:C.red   },
    { name:"In-Hand",  value:Math.round(newR.inHand), fill:C.green },
  ];

  const TABS = [
    { id:"compare",   label:"ðŸ“Š Compare"   },
    { id:"breakdown", label:"ðŸ” Breakdown" },
    { id:"chart",     label:"ðŸ“ˆ Chart"     },
    { id:"slabs",     label:"ðŸ“‹ Slabs"     },
  ];

  return (
    <div style={{ minHeight:"100vh", background:C.bg, fontFamily:C.sans, color:C.white,
      backgroundImage:`radial-gradient(ellipse 70% 50% at 10% 0%, #110e04 0%, transparent 60%),
                       radial-gradient(ellipse 50% 40% at 90% 100%, #080814 0%, transparent 60%)` }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing:border-box; }
        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-track { background:${C.bg}; }
        ::-webkit-scrollbar-thumb { background:${C.dimmed}; border-radius:4px; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance:none; }
        input::placeholder { color:${C.dimmed} !important; }
      `}</style>

      {/* â”€â”€ NAV â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <nav style={{ borderBottom:`1px solid ${C.border}`, padding:"0 28px",
        display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap",
        gap:10, height:58, position:"sticky", top:0, zIndex:50,
        background:"rgba(7,7,15,0.95)", backdropFilter:"blur(14px)" }}>

        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontFamily:C.serif, fontSize:20, fontWeight:700,
            color:C.white, letterSpacing:"-0.01em" }}>Amvisors.</span>
          <span style={{ fontSize:9, fontWeight:700, letterSpacing:"0.12em", color:C.goldDim,
            textTransform:"uppercase", borderLeft:`1px solid ${C.border}`, paddingLeft:12 }}>
            Income Tax Calculator
          </span>
        </div>

        {saving > 0 && (
          <div style={{ background:C.goldFaint, border:`1px solid ${C.goldDim}`,
            borderRadius:10, padding:"6px 14px", display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:9, color:C.muted, fontFamily:C.sans }}>
              {oldBetter ? "Old" : "New"} Regime saves you
            </span>
            <span style={{ fontSize:14, fontFamily:C.mono, fontWeight:700, color:C.gold }}>
              {fmt(saving)}
            </span>
            <span style={{ fontSize:9, color:C.muted }}>/ year</span>
          </div>
        )}
      </nav>

      {/* â”€â”€ TWO-COLUMN LAYOUT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ display:"flex", flexWrap:"wrap" }}>

        {/* â”€â”€ LEFT PANEL: INPUTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <aside style={{ width:272, flexShrink:0, borderRight:`1px solid ${C.border}`,
          padding:"22px 18px", overflowY:"auto",
          maxHeight:"calc(100vh - 58px)", position:"sticky", top:58 }}>

          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
            <p style={{ fontSize:9, fontWeight:700, letterSpacing:"0.14em",
              color:C.gold, textTransform:"uppercase", fontFamily:C.sans }}>Income Details</p>
            <span style={{ fontSize:9, background:C.goldFaint, color:C.gold,
              border:`1px solid ${C.goldDim}`, padding:"2px 8px", borderRadius:10,
              fontFamily:C.sans, fontWeight:700 }}>FY 2024â€“25</span>
          </div>

          <Field label="Annual Gross Salary" value={inp.grossSalary} onChange={set("grossSalary")}
            hint="Total salary / CTC before deductions" />
          <Field label="Other Income" value={inp.otherIncome} onChange={set("otherIncome")}
            hint="Interest, rent, freelance, capital gains" />

          <Divider label="Deductions â€” Old Regime Only" />

          <Field label="Section 80C" value={inp.d80C} onChange={set("d80C")}
            hint="PF, ELSS, LIC, PPF, home loan principal" max={150000} />
          <Field label="Section 80D â€” Health" value={inp.d80D} onChange={set("d80D")}
            hint="Medical insurance premiums" max={75000} />
          <Field label="HRA Exemption" value={inp.hra} onChange={set("hra")}
            hint="House Rent Allowance received" />
          <Field label="LTA Exemption" value={inp.lta} onChange={set("lta")}
            hint="Leave Travel Allowance" />
          <Field label="Other Deductions" value={inp.otherDed} onChange={set("otherDed")}
            hint="NPS 80CCD, 80G donations, edu loan" />

          <div style={{ marginTop:16, padding:"10px 12px",
            background:C.goldFaint, borderRadius:8, border:`1px solid ${C.goldDim}` }}>
            <p style={{ fontSize:9, color:C.goldDim, lineHeight:1.8, fontFamily:C.sans }}>
              Standard deduction auto-applied:<br/>
              <strong style={{ color:C.gold }}>â‚¹75,000</strong> â€” New Regime &nbsp;Â·&nbsp;
              <strong style={{ color:C.gold }}>â‚¹50,000</strong> â€” Old Regime
            </p>
          </div>

          <button
            onClick={() => setInp({ grossSalary:0, otherIncome:0, d80C:0, d80D:0, hra:0, lta:0, otherDed:0 })}
            style={{ width:"100%", marginTop:14, padding:"9px",
              background:"transparent", border:`1px solid ${C.border}`,
              borderRadius:8, color:C.muted, fontSize:11, fontFamily:C.sans,
              fontWeight:600, letterSpacing:"0.05em" }}>
            â†º Reset All Fields
          </button>
        </aside>

        {/* â”€â”€ RIGHT PANEL: RESULTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <main style={{ flex:1, minWidth:0, padding:"22px 20px", overflowY:"auto" }}>

          {/* Page heading */}
          <div style={{ marginBottom:20 }}>
            <h1 style={{ fontFamily:C.serif, fontSize:22, fontWeight:700,
              color:C.white, letterSpacing:"-0.01em", lineHeight:1.2 }}>
              Tax Regime Comparison.
            </h1>
            <p style={{ marginTop:4, fontSize:11, color:C.muted, fontFamily:C.sans }}>
              Old vs New Regime Â· FY 2024â€“25 (AY 2025â€“26) Â· India
            </p>
          </div>

          {/* Tabs */}
          <div style={{ display:"flex", gap:2, marginBottom:20,
            background:C.surface, borderRadius:10, padding:3,
            border:`1px solid ${C.border}`, flexWrap:"wrap" }}>
            {TABS.map(({ id, label }) => (
              <button key={id} onClick={() => setTab(id)}
                style={{ flex:1, minWidth:70, padding:"8px 6px", borderRadius:8, border:"none",
                  background: tab===id ? C.card : "transparent",
                  color: tab===id ? C.gold : C.muted,
                  fontSize:11, fontWeight: tab===id ? 700 : 500,
                  fontFamily:C.sans, letterSpacing:"0.02em", transition:"all 0.2s",
                  boxShadow: tab===id ? "0 1px 6px #00000055" : "none" }}>
                {label}
              </button>
            ))}
          </div>

          {/* â•â• TAB: COMPARE â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {tab === "compare" && (
            <div>
              <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:16 }}>
                <RegimeCard result={oldR} regime="old" isBetter={oldBetter} />
                <RegimeCard result={newR} regime="new" isBetter={!oldBetter} />
              </div>

              {/* Verdict */}
              <div style={{ padding:"16px 20px", borderRadius:12, marginBottom:16,
                background:`linear-gradient(135deg, ${C.goldFaint}, ${C.surface})`,
                border:`1px solid ${C.goldDim}`,
                display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
                <div style={{ width:44, height:44, borderRadius:"50%",
                  background:C.gold, display:"flex", alignItems:"center",
                  justifyContent:"center", fontSize:22, flexShrink:0 }}>
                  {oldBetter ? "ðŸ›" : "âœ¨"}
                </div>
                <div>
                  <p style={{ fontSize:15, fontWeight:700, color:C.gold,
                    fontFamily:C.serif, margin:0 }}>
                    {oldBetter ? "Old Regime" : "New Regime"} saves you {fmt(saving)} this year
                  </p>
                  <p style={{ fontSize:11, color:C.muted, marginTop:4, fontFamily:C.sans }}>
                    {oldBetter
                      ? "Your deductions (80C, HRA, etc.) are high enough to benefit from old regime."
                      : "Your deductions don't outweigh the lower slab rates in the new regime."}
                    {" "}Monthly savings: <strong style={{ color:C.goldLight }}>{fmt(Math.round(saving/12))}</strong>
                  </p>
                </div>
              </div>

              {/* Quick stat grid */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))", gap:10 }}>
                {[
                  { l:"Old Regime Tax",    v:fmt(oldR.total),    c:C.red    },
                  { l:"New Regime Tax",    v:fmt(newR.total),    c:C.red    },
                  { l:"Old Effective Rate",v:pct(oldR.effRate),  c:C.gold   },
                  { l:"New Effective Rate",v:pct(newR.effRate),  c:C.gold   },
                  { l:"Old Monthly TDS",   v:fmt(oldR.monthly),  c:C.orange },
                  { l:"New Monthly TDS",   v:fmt(newR.monthly),  c:C.orange },
                  { l:"Old Annual In-Hand",v:fmt(oldR.inHand),   c:C.green  },
                  { l:"New Annual In-Hand",v:fmt(newR.inHand),   c:C.green  },
                ].map(({ l, v, c }) => (
                  <div key={l} style={{ background:C.card, border:`1px solid ${C.border}`,
                    borderRadius:10, padding:"11px 13px" }}>
                    <p style={{ fontSize:9, color:C.muted, fontWeight:700,
                      letterSpacing:"0.07em", textTransform:"uppercase",
                      fontFamily:C.sans, margin:0 }}>{l}</p>
                    <p style={{ fontSize:14, color:c, fontWeight:700,
                      fontFamily:C.mono, marginTop:4, margin:"4px 0 0" }}>{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* â•â• TAB: BREAKDOWN â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {tab === "breakdown" && (
            <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
              {["old","new"].map(r => {
                const res = r==="old" ? oldR : newR;
                const accent = r==="old" ? C.blue : C.gold;
                const rows = [
                  { l:"Gross Salary",           v:inp.grossSalary },
                  { l:"Other Income",            v:inp.otherIncome },
                  { l:"Gross Total Income",      v:res.gross,      bold:true },
                  { l:"(âˆ’) Standard Deduction",  v:res.std,        neg:true  },
                  ...(r==="old" ? [
                    { l:"(âˆ’) Section 80C",        v:Math.min(inp.d80C,150000), neg:true },
                    { l:"(âˆ’) Section 80D",        v:Math.min(inp.d80D,75000),  neg:true },
                    { l:"(âˆ’) HRA Exemption",      v:Math.min(inp.hra,inp.grossSalary*0.4), neg:true },
                    { l:"(âˆ’) LTA",                v:inp.lta,     neg:true },
                    { l:"(âˆ’) Other Deductions",   v:inp.otherDed,neg:true },
                  ] : []),
                  { l:"Net Taxable Income",       v:res.taxable,    bold:true, sep:true },
                  { l:"Tax on Slabs",             v:res.base+res.rebate },
                  { l:"(âˆ’) Rebate u/s 87A",       v:res.rebate,     neg:true  },
                  { l:"Tax After Rebate",         v:res.base,       bold:true },
                  { l:"Surcharge",                v:res.sc   },
                  { l:"Health & Ed. Cess (4%)",   v:res.cess },
                  { l:"TOTAL TAX PAYABLE",        v:res.total,      bold:true, big:true, sep:true },
                  { l:"Monthly TDS",              v:res.monthly },
                  { l:"Annual Take-Home",         v:res.inHand,     color:C.green },
                ];
                return (
                  <div key={r} style={{ flex:1, minWidth:250,
                    background:C.card, border:`1px solid ${C.border}`,
                    borderRadius:14, overflow:"hidden" }}>
                    <div style={{ borderTop:`2px solid ${accent}`,
                      padding:"14px 18px", borderBottom:`1px solid ${C.border}` }}>
                      <p style={{ fontSize:12, fontWeight:700, color:accent,
                        letterSpacing:"0.08em", textTransform:"uppercase",
                        fontFamily:C.sans, margin:0 }}>
                        {r==="old" ? "Old Regime" : "New Regime"} â€” Computation
                      </p>
                    </div>
                    <div style={{ padding:"14px 18px" }}>
                      {rows.map(({ l, v, bold, big, neg, sep, color }, i) => (
                        <div key={i} style={{ display:"flex", justifyContent:"space-between",
                          alignItems:"center", padding:"6px 0",
                          borderTop: sep ? `1px solid ${C.border}` : "none",
                          marginTop: sep ? 6 : 0 }}>
                          <span style={{ fontSize: big?12:11, color: bold?C.white:C.muted,
                            fontFamily:C.sans, fontWeight: bold?600:400 }}>{l}</span>
                          <span style={{ fontSize: big?14:12, fontFamily:C.mono,
                            fontWeight: bold?700:500,
                            color: color || (big ? accent : neg ? C.green : C.muted) }}>
                            {fmt(v)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* â•â• TAB: CHART â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {tab === "chart" && (
            <div>
              <div style={{ background:C.card, border:`1px solid ${C.border}`,
                borderRadius:14, padding:"18px 16px", marginBottom:14 }}>
                <p style={{ fontSize:9, fontWeight:700, color:C.muted, letterSpacing:"0.1em",
                  textTransform:"uppercase", marginBottom:16, fontFamily:C.sans }}>
                  Old vs New â€” Side-by-Side Overview
                </p>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData} barGap={6} barCategoryGap="28%">
                    <XAxis dataKey="name" tick={{ fill:C.muted, fontSize:10, fontFamily:C.sans }}
                      axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={v => "â‚¹"+fmtL(v)}
                      tick={{ fill:C.muted, fontSize:10, fontFamily:C.sans }}
                      axisLine={false} tickLine={false} />
                    <Tooltip content={<ChartTip />} />
                    <Bar dataKey="old" name="Old Regime" radius={[5,5,0,0]} fill={C.blue} />
                    <Bar dataKey="new" name="New Regime" radius={[5,5,0,0]} fill={C.gold} />
                    <Legend wrapperStyle={{ fontSize:11, color:C.muted, fontFamily:C.sans }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
                {[
                  { title:"Old Regime â€” Tax vs In-Hand", data:pieOld },
                  { title:"New Regime â€” Tax vs In-Hand", data:pieNew },
                ].map(({ title, data }) => (
                  <div key={title} style={{ flex:1, minWidth:220, background:C.card,
                    border:`1px solid ${C.border}`, borderRadius:14, padding:"16px" }}>
                    <p style={{ fontSize:9, fontWeight:700, color:C.muted, letterSpacing:"0.1em",
                      textTransform:"uppercase", marginBottom:8, fontFamily:C.sans }}>{title}</p>
                    <ResponsiveContainer width="100%" height={190}>
                      <PieChart>
                        <Pie data={data} cx="50%" cy="50%" innerRadius={54} outerRadius={76}
                          paddingAngle={3} dataKey="value">
                          {data.map((e,i) => <Cell key={i} fill={e.fill} />)}
                        </Pie>
                        <Tooltip formatter={v => fmt(v)}
                          contentStyle={{ background:C.card, border:`1px solid ${C.border}`,
                            borderRadius:8, fontSize:12, fontFamily:C.mono, color:C.white }} />
                        <Legend wrapperStyle={{ fontSize:11, color:C.muted, fontFamily:C.sans }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* â•â• TAB: SLABS â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
          {tab === "slabs" && (
            <div>
              <div style={{ display:"flex", gap:6, marginBottom:16 }}>
                {["old","new"].map(r => (
                  <button key={r} onClick={() => setSlabSide(r)}
                    style={{ padding:"8px 20px", borderRadius:8,
                      background: slabSide===r ? C.card : "transparent",
                      color: slabSide===r ? (r==="old"?C.blue:C.gold) : C.muted,
                      fontSize:12, fontWeight:700, fontFamily:C.sans,
                      border: `1.5px solid ${slabSide===r ? (r==="old"?C.blue:C.goldDim) : C.border}`,
                      transition:"all 0.2s" }}>
                    {r==="old" ? "Old Regime" : "New Regime"}
                  </button>
                ))}
              </div>

              <div style={{ background:C.card, border:`1px solid ${C.border}`,
                borderRadius:14, overflow:"hidden", marginBottom:14 }}>
                <div style={{ padding:"12px 16px", borderBottom:`1px solid ${C.border}` }}>
                  <p style={{ fontSize:10, color:C.muted, fontWeight:700,
                    letterSpacing:"0.1em", textTransform:"uppercase", fontFamily:C.sans, margin:0 }}>
                    Slab-wise tax on &nbsp;
                    <span style={{ color:C.gold, fontFamily:C.mono }}>
                      {fmt(slabSide==="old" ? oldR.taxable : newR.taxable)}
                    </span>
                    &nbsp;taxable income
                  </p>
                </div>
                <SlabTable taxable={slabSide==="old" ? oldR.taxable : newR.taxable} regime={slabSide} />
              </div>

              {/* Reference cards */}
              <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
                {[
                  { regime:"old", accent:C.blue, title:"Old Regime Tax Slabs",
                    slabs:[["Up to â‚¹2.5L","Nil"],["â‚¹2.5L â€“ â‚¹5L","5%"],["â‚¹5L â€“ â‚¹10L","20%"],["Above â‚¹10L","30%"]],
                    note:"Rebate: full rebate if income â‰¤ â‚¹5L Â· Std. deduction â‚¹50,000" },
                  { regime:"new", accent:C.gold, title:"New Regime Tax Slabs",
                    slabs:[["Up to â‚¹3L","Nil"],["â‚¹3L â€“ â‚¹7L","5%"],["â‚¹7L â€“ â‚¹10L","10%"],["â‚¹10L â€“ â‚¹12L","15%"],["â‚¹12L â€“ â‚¹15L","20%"],["Above â‚¹15L","30%"]],
                    note:"Rebate: full rebate if income â‰¤ â‚¹7L Â· Std. deduction â‚¹75,000" },
                ].map(({ accent, title, slabs, note }) => (
                  <div key={title} style={{ flex:1, minWidth:200, background:C.card,
                    border:`1px solid ${C.border}`, borderRadius:12, padding:16 }}>
                    <p style={{ fontSize:10, fontWeight:700, color:accent, textTransform:"uppercase",
                      letterSpacing:"0.1em", fontFamily:C.sans, marginBottom:12 }}>{title}</p>
                    {slabs.map(([s,r]) => {
                      const c = r==="Nil"?C.green:r==="5%"?C.blue:r==="10%"?C.blue:r==="15%"?C.orange:r==="20%"?C.orange:C.red;
                      return (
                        <div key={s} style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                          <span style={{ fontSize:11, color:C.muted, fontFamily:C.sans }}>{s}</span>
                          <span style={{ fontSize:11, fontWeight:700, fontFamily:C.mono, color:c }}>{r}</span>
                        </div>
                      );
                    })}
                    <p style={{ fontSize:9, color:C.dimmed, marginTop:10,
                      fontFamily:C.sans, lineHeight:1.7 }}>{note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <p style={{ marginTop:28, fontSize:9, color:C.dimmed, textAlign:"center",
            fontFamily:C.sans, letterSpacing:"0.05em", lineHeight:1.8 }}>
            FOR REFERENCE ONLY Â· Consult a Chartered Accountant for personalised advice Â·
            4% Health & Education Cess included Â· Surcharge applicable on high incomes<br/>
            Â© 2026 Amvisors. Â· Premium Accounting & Taxation Services
          </p>
        </main>
      </div>
    </div>
  );
}


class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return <div style={{color:'red', padding:'20px'}}>
        <h1>Something went wrong.</h1>
        <pre>{this.state.error.message}</pre>
        <pre>{this.state.error.stack}</pre>
      </div>;
    }
    return this.props.children;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<ErrorBoundary><App /></ErrorBoundary>);
    
