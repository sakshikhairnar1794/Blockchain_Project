import { useState } from "react"
import {
  FiSearch, FiCheckCircle, FiXCircle,
  FiClock, FiUser, FiPackage, FiHash
} from "react-icons/fi"
import { HiOutlineShieldCheck, HiOutlineShieldExclamation } from "react-icons/hi"

export default function VerifyProduct({ contract }) {
  const [searchId, setSearchId] = useState("")
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
  const [focused, setFocused]   = useState(false)

  const verify = async () => {
    if (!contract)
      return setResult({ type: "error", message: "Please connect your wallet first." })
    if (!searchId.trim())
      return setResult({ type: "error", message: "Please enter a Product ID." })

    setLoading(true); setResult(null)
    try {
      const [isGenuine, name, manufacturer, timestamp] =
        await contract.verifyProduct(searchId.trim())
      if (isGenuine) {
        setResult({
          type: "genuine", name, manufacturer,
          date: new Date(Number(timestamp) * 1000).toLocaleString(),
          productId: searchId.trim(),
        })
      } else {
        setResult({ type: "fake", productId: searchId.trim() })
      }
    } catch {
      setResult({ type: "error", message: "Verification failed. Check your wallet connection." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={S.page}>

      {/* search card */}
      <div style={S.card}>
        <div style={S.cardHead}>
          <div style={S.iconBox}><FiSearch size={22} color="#4F6EF7" /></div>
          <div>
            <h2 style={S.cardTitle}>Verify Product</h2>
            <p style={S.cardSub}>Check if a product is genuine or counterfeit</p>
          </div>
        </div>

        <div style={S.row}>
          <div style={{ ...S.inputWrap, ...(focused ? S.inputOn : {}) }}>
            <FiHash size={15} color={focused ? "#4F6EF7" : "#94A3B8"} />
            <input
              style={S.input}
              placeholder="Enter Product ID to verify…"
              value={searchId}
              onChange={e => setSearchId(e.target.value)}
              onKeyDown={e => e.key === "Enter" && verify()}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
            {searchId && (
              <button style={S.clear}
                onClick={() => { setSearchId(""); setResult(null) }}>✕</button>
            )}
          </div>
          <button
            style={{ ...S.verifyBtn, ...(loading ? S.verifyOff : {}) }}
            onClick={verify} disabled={loading}
          >
            {loading ? <Spin /> : <FiSearch size={17} />}
            {loading ? "Verifying…" : "Verify"}
          </button>
        </div>

        <p style={S.hint}>
          💡 Scan the product QR code to get the Product ID, then paste it above.
        </p>
      </div>

      {/* result */}
      {result ? <Result result={result} /> : <EmptyState />}
    </div>
  )
}

/* ── Result ── */
function Result({ result }) {
  if (result.type === "genuine") return (
    <div style={{ ...R.card, ...R.genuineCard }}>
      <div style={R.head}>
        <div style={{ ...R.iconBig, background:"#ECFDF5", border:"2px solid #6EE7B7" }}>
          <HiOutlineShieldCheck size={38} color="#059669" />
        </div>
        <div>
          <span style={{ ...R.badge, ...R.genuineBadge }}>
            <FiCheckCircle size={12} /> GENUINE PRODUCT
          </span>
          <h3 style={{ ...R.title, color:"#14532D" }}>✅ This product is authentic!</h3>
          <p style={R.sub}>Verified on blockchain — registered and genuine.</p>
        </div>
      </div>

      <div style={R.divider} />

      <div style={R.grid} className="info-grid">
        <InfoBox icon={<FiHash    size={13}/>} label="Product ID"    value={result.productId} />
        <InfoBox icon={<FiPackage size={13}/>} label="Product Name"  value={result.name} />
        <InfoBox icon={<FiUser    size={13}/>} label="Manufacturer"  value={result.manufacturer} />
        <InfoBox icon={<FiClock   size={13}/>} label="Registered On" value={result.date} />
      </div>
    </div>
  )

  if (result.type === "fake") return (
    <div style={{ ...R.card, ...R.fakeCard }}>
      <div style={R.head}>
        <div style={{ ...R.iconBig, background:"#FEF2F2", border:"2px solid #FECACA" }}>
          <HiOutlineShieldExclamation size={38} color="#DC2626" />
        </div>
        <div>
          <span style={{ ...R.badge, ...R.fakeBadge }}>
            <FiXCircle size={12} /> UNVERIFIED
          </span>
          <h3 style={{ ...R.title, color:"#991B1B" }}>❌ Product not found!</h3>
          <p style={R.sub}>
            This ID is not registered on the blockchain. It may be counterfeit.
          </p>
        </div>
      </div>
      <div style={R.fakeWarn}>
        ⚠️ Warning: Do not purchase or use this product. Contact the manufacturer for verification.
      </div>
    </div>
  )

  return (
    <div style={{ ...R.card, background:"#FFFBEB", border:"1.5px solid #FDE68A" }}>
      <p style={{ color:"#92400E", fontWeight:600, fontSize:14 }}>⚠️ {result.message}</p>
    </div>
  )
}

function InfoBox({ icon, label, value }) {
  return (
    <div style={R.infoBox}>
      <div style={R.infoLabel}><span style={{ color:"#6EE7B7" }}>{icon}</span>{label}</div>
      <div style={R.infoVal}>{value}</div>
    </div>
  )
}

function EmptyState() {
  return (
    <div style={S.empty}>
      <div style={S.emptyIcon}><HiOutlineShieldCheck size={52} color="#CBD5E1" /></div>
      <p style={S.emptyTitle}>No verification yet</p>
      <p style={S.emptyText}>
        Enter a product ID above to check its authenticity on the blockchain
      </p>
      <div style={S.steps}>
        {["Enter Product ID", "Query Blockchain", "See Result"].map((t, i) => (
          <div key={i} style={S.step}>
            <div style={S.stepNum}>{i + 1}</div>
            <span style={S.stepTxt}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Spin() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
      style={{ animation:"spin 1s linear infinite" }}>
      <circle cx="12" cy="12" r="10" stroke="currentColor"
        strokeWidth="3" strokeDasharray="31.4" strokeLinecap="round"/>
    </svg>
  )
}

/* ── styles ── */
const S = {
  page: { display:"flex", flexDirection:"column", gap:20 },
  card: {
    background:"#fff", borderRadius:20,
    boxShadow:"0 4px 24px rgba(79,110,247,0.09)",
    padding:32, border:"1px solid #E8EDFF",
  },
  cardHead: { display:"flex", alignItems:"center", gap:14, marginBottom:24 },
  iconBox: {
    width:48, height:48, borderRadius:14, flexShrink:0,
    background:"linear-gradient(135deg,#EEF1FF,#E0E7FF)",
    display:"flex", alignItems:"center", justifyContent:"center",
  },
  cardTitle: {
    fontFamily:"'Syne',sans-serif", fontWeight:700,
    fontSize:20, color:"#0F172A",
  },
  cardSub: { fontSize:13, color:"#64748B", marginTop:2 },
  row: { display:"flex", gap:12 },
  inputWrap: {
    flex:1, display:"flex", alignItems:"center", gap:10,
    border:"1.5px solid #E2E8F0", borderRadius:12,
    padding:"0 16px", background:"#F8FAFF",
    transition:"all 0.2s", height:52,
  },
  inputOn: {
    borderColor:"#4F6EF7", background:"#fff",
    boxShadow:"0 0 0 3px rgba(79,110,247,0.12)",
  },
  input: {
    flex:1, border:"none", background:"transparent",
    fontSize:15, color:"#0F172A",
    fontFamily:"'DM Sans',sans-serif", outline:"none",
  },
  clear: {
    border:"none", background:"transparent",
    cursor:"pointer", color:"#94A3B8", fontSize:14, padding:4,
  },
  verifyBtn: {
    background:"linear-gradient(135deg,#4F6EF7,#7C3AED)",
    color:"#fff", border:"none", borderRadius:12,
    padding:"0 26px", height:52, fontWeight:700, fontSize:15,
    cursor:"pointer", display:"flex", alignItems:"center", gap:8,
    fontFamily:"'DM Sans',sans-serif",
    boxShadow:"0 3px 14px rgba(79,110,247,0.38)",
    whiteSpace:"nowrap",
  },
  verifyOff: { opacity:0.65, cursor:"not-allowed" },
  hint: {
    marginTop:14, fontSize:12, color:"#94A3B8",
    background:"#F8FAFF", padding:"8px 12px", borderRadius:8,
  },
  empty: {
    background:"#fff", borderRadius:20,
    border:"1.5px dashed #CBD5E1", padding:48,
    display:"flex", flexDirection:"column",
    alignItems:"center", textAlign:"center", gap:12,
  },
  emptyIcon: {
    width:92, height:92, borderRadius:"50%",
    background:"#F1F5F9",
    display:"flex", alignItems:"center", justifyContent:"center",
  },
  emptyTitle: { fontWeight:700, fontSize:17, color:"#334155" },
  emptyText:  { fontSize:13, color:"#94A3B8", maxWidth:340, lineHeight:1.65 },
  steps: { display:"flex", gap:8, marginTop:8, flexWrap:"wrap", justifyContent:"center" },
  step:  {
    display:"flex", alignItems:"center", gap:6,
    background:"#F8FAFF", border:"1px solid #E2E8F0",
    borderRadius:999, padding:"6px 14px",
  },
  stepNum: {
    width:20, height:20, borderRadius:"50%",
    background:"linear-gradient(135deg,#4F6EF7,#7C3AED)",
    color:"#fff", fontSize:11, fontWeight:700,
    display:"flex", alignItems:"center", justifyContent:"center",
  },
  stepTxt: { fontSize:12, fontWeight:600, color:"#64748B" },
}

const R = {
  card: { borderRadius:20, padding:28, border:"1.5px solid", boxShadow:"0 4px 24px rgba(0,0,0,0.06)" },
  genuineCard: { background:"#F0FDF9", borderColor:"#6EE7B7" },
  fakeCard:    { background:"#FFF5F5", borderColor:"#FECACA" },
  head: { display:"flex", alignItems:"flex-start", gap:18, marginBottom:20 },
  iconBig: {
    width:72, height:72, borderRadius:20,
    display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
  },
  badge: {
    display:"inline-flex", alignItems:"center", gap:5,
    borderRadius:999, padding:"4px 12px",
    fontSize:11, fontWeight:700, letterSpacing:0.5, marginBottom:8,
  },
  genuineBadge: { background:"#DCFCE7", color:"#166534" },
  fakeBadge:    { background:"#FEE2E2", color:"#991B1B" },
  title: {
    fontFamily:"'Syne',sans-serif", fontWeight:700,
    fontSize:20, marginBottom:4,
  },
  sub:  { fontSize:13, color:"#64748B" },
  divider: { height:1, background:"#D1FAE5", margin:"4px 0 20px" },
  grid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 },
  infoBox: {
    background:"#fff", borderRadius:12,
    padding:"12px 16px", border:"1px solid #D1FAE5",
  },
  infoLabel: {
    display:"flex", alignItems:"center", gap:6,
    fontSize:11, color:"#64748B", fontWeight:600,
    textTransform:"uppercase", letterSpacing:0.5, marginBottom:4,
  },
  infoVal: { fontSize:14, fontWeight:700, color:"#0F172A" },
  fakeWarn: {
    background:"#FEE2E2", border:"1px solid #FECACA",
    borderRadius:12, padding:"13px 16px",
    fontSize:13, color:"#991B1B", fontWeight:500, marginTop:4,
  },
}