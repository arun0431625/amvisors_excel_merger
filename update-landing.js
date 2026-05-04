const fs = require('fs');
let html = fs.readFileSync('tax-calculator.html','utf8');

// ======= 1. ADD NEW STATE VARIABLES =======
const oldState = `  const [showModal, setShowModal] = useState(false);
  const [modalName, setModalName] = useState("");
  const [modalPan, setModalPan]   = useState("");
  const [modalRegime, setModalRegime] = useState("new");`;

const newState = `  const [showModal, setShowModal] = useState(false);
  const [modalName, setModalName] = useState("");
  const [modalPan, setModalPan]   = useState("");
  const [modalRegime, setModalRegime] = useState("new");

  // Landing & Personalized flow
  const [appMode, setAppMode] = useState(null); // null=landing, "quick", "personalized"
  const [onboardStep, setOnboardStep] = useState(0); // 0=mode, 1=details, 2=sources
  const [userName, setUserName] = useState("");
  const [userPan, setUserPan] = useState("");
  const [userStatus, setUserStatus] = useState("Individual");
  const [selectedSources, setSelectedSources] = useState(["salary"]);
  const [dedOpen, setDedOpen] = useState(false);

  // Auto-detect status from PAN 4th character
  useEffect(() => {
    if (userPan.length >= 4) {
      const ch = userPan[3].toUpperCase();
      const map = { P:"Individual", C:"Company", H:"HUF", F:"Firm", A:"AOP", T:"Trust", B:"BOI", L:"Local Authority", J:"AJP", G:"Government" };
      setUserStatus(map[ch] || "Individual");
    }
  }, [userPan]);`;

html = html.replace(oldState, newState);

// ======= 2. REPLACE RETURN JSX - ADD LANDING POPUP =======
// Insert landing popup right after the <style> block and before the NAV
const navMarker = `      {/* ── NAV ───────────────────────────────────── */}`;

const landingPopup = `      {/* ── LANDING / ONBOARDING POPUP ── */}
      {appMode === null && (
        <div style={{ position:"fixed", inset:0, zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center",
          background:"rgba(11,19,43,0.7)", backdropFilter:"blur(8px)" }}>
          <div style={{ background:"#fff", borderRadius:18, width:480, maxWidth:"95vw", overflow:"hidden",
            boxShadow:"0 30px 80px rgba(0,0,0,0.3)", animation:"fadeIn 0.3s ease" }}>

            {onboardStep === 0 && (<div style={{ padding:"36px 32px" }}>
              <div style={{ textAlign:"center", marginBottom:28 }}>
                <span style={{ fontFamily:C.serif, fontSize:24, fontWeight:700, color:C.blue }}>Amvisors.</span>
                <p style={{ fontSize:11, color:C.muted, fontFamily:C.sans, marginTop:4, letterSpacing:"0.06em" }}>INCOME TAX CALCULATOR</p>
              </div>
              <p style={{ fontSize:13, color:C.muted, fontFamily:C.sans, textAlign:"center", marginBottom:24 }}>Choose your experience</p>

              <div style={{ display:"flex", gap:14 }}>
                {[
                  { id:"quick", icon:"\u26A1", title:"Quick Calculator", desc:"Jump right in. Enter income & compare regimes instantly." },
                  { id:"personalized", icon:"\uD83C\uDFAF", title:"Personalized Calculator", desc:"Enter your details for a tailored, comprehensive tax analysis." }
                ].map(opt => (
                  <div key={opt.id} onClick={() => { if(opt.id==="quick"){ setAppMode("quick"); } else { setOnboardStep(1); } }}
                    style={{ flex:1, padding:"20px 16px", borderRadius:14, border:\`1.5px solid \${C.border}\`,
                      cursor:"pointer", textAlign:"center", transition:"all 0.25s",
                      background: "linear-gradient(135deg, #FAFAFA 0%, #fff 100%)" }}
                    onMouseOver={e => { e.currentTarget.style.borderColor=C.gold; e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(212,175,55,0.15)"; }}
                    onMouseOut={e => { e.currentTarget.style.borderColor="rgba(11,19,43,0.1)"; e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="none"; }}>
                    <div style={{ fontSize:32, marginBottom:10 }}>{opt.icon}</div>
                    <p style={{ fontSize:13, fontWeight:700, color:C.blue, fontFamily:C.sans, marginBottom:6 }}>{opt.title}</p>
                    <p style={{ fontSize:11, color:C.muted, fontFamily:C.sans, lineHeight:1.5 }}>{opt.desc}</p>
                  </div>
                ))}
              </div>
            </div>)}

            {onboardStep === 1 && (<div style={{ padding:"36px 32px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:24 }}>
                <button onClick={() => setOnboardStep(0)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:C.muted }}>\u2190</button>
                <div>
                  <p style={{ fontSize:16, fontWeight:700, color:C.blue, fontFamily:C.serif, margin:0 }}>Your Details</p>
                  <p style={{ fontSize:10, color:C.muted, fontFamily:C.sans, margin:0 }}>Step 1 of 2</p>
                </div>
              </div>

              <label style={{ fontSize:10, fontWeight:700, color:C.muted, letterSpacing:"0.08em", textTransform:"uppercase", fontFamily:C.sans }}>Full Name</label>
              <input value={userName} onChange={e=>setUserName(e.target.value)} placeholder="e.g. Rajesh Kumar"
                style={{ width:"100%", padding:"10px 12px", border:\`1px solid \${C.border}\`, borderRadius:8, fontSize:14, fontFamily:C.sans, marginTop:4, marginBottom:16, boxSizing:"border-box" }} />

              <label style={{ fontSize:10, fontWeight:700, color:C.muted, letterSpacing:"0.08em", textTransform:"uppercase", fontFamily:C.sans }}>PAN Number</label>
              <input value={userPan} onChange={e=>setUserPan(e.target.value.toUpperCase())} placeholder="ABCDE1234F" maxLength={10}
                style={{ width:"100%", padding:"10px 12px", border:\`1px solid \${C.border}\`, borderRadius:8, fontSize:14, fontFamily:C.mono, marginTop:4, marginBottom:16, boxSizing:"border-box", letterSpacing:"0.12em" }} />

              <label style={{ fontSize:10, fontWeight:700, color:C.muted, letterSpacing:"0.08em", textTransform:"uppercase", fontFamily:C.sans }}>Status (Auto-detected from PAN)</label>
              <div style={{ padding:"10px 12px", background:C.goldFaint, border:\`1px solid \${C.goldDim}\`, borderRadius:8, marginTop:4, marginBottom:20,
                fontSize:13, fontWeight:600, fontFamily:C.sans, color:C.blue }}>
                {userStatus}
              </div>

              <button onClick={() => setOnboardStep(2)} disabled={!userName.trim()}
                style={{ width:"100%", padding:"12px", background: userName.trim() ? C.blue : C.border, border:"none",
                  borderRadius:10, color:"#fff", fontSize:13, fontFamily:C.sans, fontWeight:700, cursor: userName.trim() ? "pointer" : "not-allowed" }}>
                Continue \u2192
              </button>
            </div>)}

            {onboardStep === 2 && (<div style={{ padding:"36px 32px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:24 }}>
                <button onClick={() => setOnboardStep(1)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:C.muted }}>\u2190</button>
                <div>
                  <p style={{ fontSize:16, fontWeight:700, color:C.blue, fontFamily:C.serif, margin:0 }}>Sources of Income</p>
                  <p style={{ fontSize:10, color:C.muted, fontFamily:C.sans, margin:0 }}>Step 2 of 2 \u00b7 Select all applicable</p>
                </div>
              </div>

              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {[
                  { id:"salary", icon:"\uD83D\uDCBC", title:"Salary / Pension", desc:"Income from employment, pension, or gratuity" },
                  { id:"house", icon:"\uD83C\uDFE0", title:"House Property", desc:"Rental income, home loan interest benefit" },
                  { id:"business", icon:"\uD83D\uDCCA", title:"Business / Profession", desc:"Self-employment, freelancing, professional fees" },
                  { id:"capital", icon:"\uD83D\uDCC8", title:"Capital Gains", desc:"Stocks, mutual funds, property sale profits" },
                  { id:"other", icon:"\uD83D\uDCB0", title:"Other Sources", desc:"FD interest, dividends, lottery, gifts" }
                ].map(src => {
                  const sel = selectedSources.includes(src.id);
                  return (
                    <div key={src.id} onClick={() => setSelectedSources(prev => sel ? prev.filter(s=>s!==src.id) : [...prev, src.id])}
                      style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 14px", borderRadius:12,
                        border:\`1.5px solid \${sel ? C.gold : C.border}\`, background: sel ? C.goldFaint : "#fff",
                        cursor:"pointer", transition:"all 0.2s" }}>
                      <div style={{ fontSize:24, width:36, textAlign:"center" }}>{src.icon}</div>
                      <div style={{ flex:1 }}>
                        <p style={{ fontSize:13, fontWeight:700, color: sel ? C.blue : C.muted, fontFamily:C.sans, margin:0 }}>{src.title}</p>
                        <p style={{ fontSize:10, color:C.dimmed, fontFamily:C.sans, margin:"2px 0 0" }}>{src.desc}</p>
                      </div>
                      <div style={{ width:20, height:20, borderRadius:6, border:\`2px solid \${sel ? C.gold : C.border}\`,
                        background: sel ? C.gold : "transparent", display:"flex", alignItems:"center", justifyContent:"center" }}>
                        {sel && <span style={{ color:"#fff", fontSize:12, fontWeight:800 }}>\u2713</span>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button onClick={() => { setAppMode("personalized"); setOnboardStep(0); }} disabled={selectedSources.length===0}
                style={{ width:"100%", marginTop:20, padding:"12px", background: selectedSources.length ? C.gold : C.border,
                  border:"none", borderRadius:10, color:"#fff", fontSize:13, fontFamily:C.sans, fontWeight:700,
                  cursor: selectedSources.length ? "pointer" : "not-allowed" }}>
                Start Calculator \u2192
              </button>
            </div>)}
          </div>
        </div>
      )}

      {/* ── NAV ───────────────────────────────────── */}`;

html = html.replace(navMarker, landingPopup);

// ======= 3. ADD USER INFO TO NAVBAR (for personalized mode) =======
const navEnd = `        {saving > 0 && (`;
const navEndNew = `        {appMode === "personalized" && userName && (
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"4px 12px",
            background:"rgba(11,19,43,0.04)", borderRadius:8, border:\`1px solid \${C.border}\` }}>
            <span style={{ fontSize:10, color:C.muted, fontFamily:C.sans }}>Assessee:</span>
            <span style={{ fontSize:11, fontWeight:700, color:C.blue, fontFamily:C.sans }}>{userName}</span>
            {userPan && <span style={{ fontSize:10, color:C.dimmed, fontFamily:C.mono, letterSpacing:"0.05em" }}>{userPan}</span>}
            <span style={{ fontSize:9, color:C.gold, fontWeight:600, fontFamily:C.sans, background:C.goldFaint,
              padding:"2px 6px", borderRadius:4 }}>{userStatus}</span>
          </div>
        )}

        {saving > 0 && (`;

html = html.replace(navEnd, navEndNew);

// ======= 4. COLLAPSIBLE DEDUCTIONS =======
const oldDed = `          <Divider label="Deductions — Old Regime Only" />

          <Field label="Section 80C" value={inp.d80C} onChange={set("d80C")}
            hint="PF, ELSS, LIC, PPF, home loan principal" max={150000} />
          <Field label="Section 80D — Health" value={inp.d80D} onChange={set("d80D")}
            hint="Medical insurance premiums" max={75000} />
          <Field label="HRA Exemption" value={inp.hra} onChange={set("hra")}
            hint="House Rent Allowance received" />
          <Field label="LTA Exemption" value={inp.lta} onChange={set("lta")}
            hint="Leave Travel Allowance" />
          <Field label="Other Deductions" value={inp.otherDed} onChange={set("otherDed")}
            hint="NPS 80CCD, 80G donations, edu loan" />`;

const newDed = `          {/* Collapsible Deductions */}
          <div onClick={() => setDedOpen(!dedOpen)}
            style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
              cursor:"pointer", margin:"14px 0 6px", padding:"8px 10px",
              background:C.goldFaint, borderRadius:8, border:\`1px solid \${C.goldDim}\`, userSelect:"none" }}>
            <span style={{ fontSize:10, fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase",
              color:C.gold, fontFamily:C.sans }}>Deductions — Old Regime</span>
            <span style={{ fontSize:14, color:C.gold, transition:"transform 0.3s",
              transform: dedOpen ? "rotate(180deg)" : "rotate(0deg)" }}>\u25BC</span>
          </div>

          {dedOpen && (<div style={{ animation:"slideDown 0.2s ease" }}>
            <Field label="Section 80C" value={inp.d80C} onChange={set("d80C")}
              hint="PF, ELSS, LIC, PPF, home loan principal" max={150000} />
            <Field label="Section 80D — Health" value={inp.d80D} onChange={set("d80D")}
              hint="Medical insurance premiums" max={75000} />
            <Field label="HRA Exemption" value={inp.hra} onChange={set("hra")}
              hint="House Rent Allowance received" />
            <Field label="LTA Exemption" value={inp.lta} onChange={set("lta")}
              hint="Leave Travel Allowance" />
            <Field label="Other Deductions" value={inp.otherDed} onChange={set("otherDed")}
              hint="NPS 80CCD, 80G donations, edu loan" />
          </div>)}`;

html = html.replace(oldDed, newDed);

// ======= 5. ADD ANIMATIONS TO STYLE BLOCK =======
const styleEnd = `        input::placeholder { color:\${C.dimmed} !important; }`;
const styleEndNew = `        input::placeholder { color:\${C.dimmed} !important; }
        @keyframes fadeIn { from { opacity:0; transform:scale(0.95); } to { opacity:1; transform:scale(1); } }
        @keyframes slideDown { from { opacity:0; max-height:0; } to { opacity:1; max-height:500px; } }`;

html = html.replace(styleEnd, styleEndNew);

fs.writeFileSync('tax-calculator.html', html);
console.log('All updates applied successfully!');
