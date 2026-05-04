const fs = require('fs');
let html = fs.readFileSync('tax-calculator.html','utf8');

// 1. Replace dark overlay with clear background
html = html.replace(
  'background:"rgba(11,19,43,0.7)", backdropFilter:"blur(8px)"',
  'background:"rgba(250,251,253,0.95)"'
);

// 2. Make popup bigger
html = html.replace(
  'width:480, maxWidth:"95vw"',
  'width:600, maxWidth:"95vw"'
);
html = html.replace(
  'boxShadow:"0 30px 80px rgba(0,0,0,0.3)"',
  'boxShadow:"0 30px 80px rgba(0,0,0,0.15)", border:`1px solid ${C.border}`'
);

// 3. Replace step 0 content: was mode selection, now country selection
// Find the onboardStep === 0 block and replace it
const step0Start = `{onboardStep === 0 && (<div style={{ padding:"36px 32px" }}>`;
const step0End = `</div>)}

            {onboardStep === 1`;

const step0StartIdx = html.indexOf(step0Start);
const step0EndIdx = html.indexOf(step0End);

if (step0StartIdx === -1 || step0EndIdx === -1) {
  console.error('Step 0 markers not found!', step0StartIdx, step0EndIdx);
  process.exit(1);
}

const newStep0 = `{onboardStep === 0 && (<div style={{ padding:"40px 36px" }}>
              <div style={{ textAlign:"center", marginBottom:32 }}>
                <span style={{ fontFamily:C.serif, fontSize:28, fontWeight:700, color:C.blue }}>Amvisors.</span>
                <p style={{ fontSize:11, color:C.gold, fontFamily:C.sans, marginTop:4, letterSpacing:"0.12em", fontWeight:600 }}>TAX CALCULATOR</p>
              </div>

              <p style={{ fontSize:10, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", color:C.muted, fontFamily:C.sans, marginBottom:10 }}>Select Jurisdiction</p>
              <div style={{ display:"flex", gap:12, marginBottom:28 }}>
                {[
                  { id:"india", flag:"\\uD83C\\uDDEE\\uD83C\\uDDF3", title:"India", desc:"Income Tax Act \u00b7 Old vs New Regime" },
                  { id:"us", flag:"\\uD83C\\uDDFA\\uD83C\\uDDF8", title:"United States", desc:"IRS Federal Tax 2026 \u00b7 All Filing Statuses" }
                ].map(c => (
                  <div key={c.id} onClick={() => { if(c.id==="us"){ window.location.href="us-tax-calculator.html"; } else { setOnboardStep(0.5); } }}
                    style={{ flex:1, padding:"18px 16px", borderRadius:14, border:\`1.5px solid \${C.border}\`,
                      cursor:"pointer", display:"flex", alignItems:"center", gap:14, transition:"all 0.25s",
                      background:"linear-gradient(135deg, #FAFAFA 0%, #fff 100%)" }}
                    onMouseOver={e => { e.currentTarget.style.borderColor=C.gold; e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(212,175,55,0.12)"; }}
                    onMouseOut={e => { e.currentTarget.style.borderColor="rgba(11,19,43,0.1)"; e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="none"; }}>
                    <div style={{ fontSize:36 }}>{c.flag}</div>
                    <div>
                      <p style={{ fontSize:14, fontWeight:700, color:C.blue, fontFamily:C.sans, margin:0 }}>{c.title}</p>
                      <p style={{ fontSize:10, color:C.muted, fontFamily:C.sans, margin:"2px 0 0" }}>{c.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>)}

            {onboardStep === 0.5 && (<div style={{ padding:"40px 36px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:28 }}>
                <button onClick={() => setOnboardStep(0)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:C.muted }}>\\u2190</button>
                <div>
                  <span style={{ fontFamily:C.serif, fontSize:22, fontWeight:700, color:C.blue }}>India Tax Calculator</span>
                  <p style={{ fontSize:10, color:C.muted, fontFamily:C.sans, margin:0, letterSpacing:"0.06em" }}>Choose your experience</p>
                </div>
              </div>

              <div style={{ display:"flex", gap:14 }}>
                {[
                  { id:"quick", icon:"\\u26A1", title:"Quick Calculator", desc:"Jump right in. Enter income & compare Old vs New regime instantly." },
                  { id:"personalized", icon:"\\uD83C\\uDFAF", title:"Personalized Calculator", desc:"Enter your details for a tailored, comprehensive tax analysis with full deduction profiling." }
                ].map(opt => (
                  <div key={opt.id} onClick={() => { if(opt.id==="quick"){ setAppMode("quick"); } else { setOnboardStep(1); } }}
                    style={{ flex:1, padding:"24px 18px", borderRadius:14, border:\`1.5px solid \${C.border}\`,
                      cursor:"pointer", textAlign:"center", transition:"all 0.25s",
                      background: "linear-gradient(135deg, #FAFAFA 0%, #fff 100%)" }}
                    onMouseOver={e => { e.currentTarget.style.borderColor=C.gold; e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(212,175,55,0.15)"; }}
                    onMouseOut={e => { e.currentTarget.style.borderColor="rgba(11,19,43,0.1)"; e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="none"; }}>
                    <div style={{ fontSize:36, marginBottom:12 }}>{opt.icon}</div>
                    <p style={{ fontSize:14, fontWeight:700, color:C.blue, fontFamily:C.sans, marginBottom:8 }}>{opt.title}</p>
                    <p style={{ fontSize:11, color:C.muted, fontFamily:C.sans, lineHeight:1.6 }}>{opt.desc}</p>
                  </div>
                ))}
              </div>
            </div>)}

            {onboardStep === 1`;

html = html.substring(0, step0StartIdx) + newStep0 + html.substring(step0EndIdx);

// 4. Fix the back button on step 1 to go to step 0.5 instead of 0
html = html.replace(
  '<button onClick={() => setOnboardStep(0)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:C.muted }}>\u2190</button>\n                <div>\n                  <p style={{ fontSize:16, fontWeight:700, color:C.blue, fontFamily:C.serif, margin:0 }}>Your Details</p>',
  '<button onClick={() => setOnboardStep(0.5)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:C.muted }}>\u2190</button>\n                <div>\n                  <p style={{ fontSize:16, fontWeight:700, color:C.blue, fontFamily:C.serif, margin:0 }}>Your Details</p>'
);

fs.writeFileSync('tax-calculator.html', html);
console.log('Landing popup updated with country selection!');
