import { useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import {
  FiPackage, FiUser, FiHash,
  FiCheckCircle, FiAlertCircle
} from "react-icons/fi"
import { HiOutlineQrcode } from "react-icons/hi"

export default function RegisterProduct({ contract, account }) {
  const [productId, setProductId]       = useState("")
  const [name, setName]                 = useState("")
  const [manufacturer, setManufacturer] = useState("")
  const [loading, setLoading]           = useState(false)
  const [status, setStatus]             = useState(null)
  const [qrData, setQrData]             = useState(null)
  const [focused, setFocused]           = useState(null)

  const handleRegister = async () => {
    if (!contract)
      return setStatus({ type: "error", message: "Please connect your wallet first." })
    if (!productId || !name || !manufacturer)
      return setStatus({ type: "error", message: "All fields are required." })

    setLoading(true); setStatus(null); setQrData(null)
    try {
      const tx = await contract.registerProduct(
        productId.trim(), name.trim(), manufacturer.trim()
      )
      setStatus({ type: "loading", message: "Transaction submitted. Waiting for confirmation…" })
      await tx.wait()
      setStatus({ type: "success", message: `"${name}" registered successfully on blockchain!` })
      setQrData(JSON.stringify({
        productId: productId.trim(),
        name: name.trim(),
        manufacturer: manufacturer.trim(),
      }))
    } catch (err) {
      const raw = err?.reason || err?.message || "Transaction failed."
      const msg = raw.includes("already registered")
        ? "This Product ID is already registered."
        : raw.length > 120 ? "Transaction rejected or failed." : raw
      setStatus({ type: "error", message: msg })
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setProductId(""); setName(""); setManufacturer("")
    setStatus(null); setQrData(null)
  }

  return (
    <div style={S.wrapper} className="reg-wrapper">

      {/* ── LEFT: FORM ── */}
      <div style={S.card}>
        <div style={S.cardHead}>
          <div style={S.iconBox}><FiPackage size={22} color="#4F6EF7" /></div>
          <div>
            <h2 style={S.cardTitle}>Register Product</h2>
            <p style={S.cardSub}>Add a new product to the blockchain registry</p>
          </div>
        </div>

        <div style={S.form}>
          <Field
            label="Product ID"
            icon={<FiHash size={15} color={focused === "id" ? "#4F6EF7" : "#94A3B8"} />}
            placeholder="e.g. PROD-2024-001"
            value={productId} onChange={setProductId}
            focused={focused === "id"}
            onFocus={() => setFocused("id")}
            onBlur={() => setFocused(null)}
          />
          <Field
            label="Product Name"
            icon={<FiPackage size={15} color={focused === "nm" ? "#4F6EF7" : "#94A3B8"} />}
            placeholder="e.g. iPhone 15 Pro"
            value={name} onChange={setName}
            focused={focused === "nm"}
            onFocus={() => setFocused("nm")}
            onBlur={() => setFocused(null)}
          />
          <Field
            label="Manufacturer"
            icon={<FiUser size={15} color={focused === "mf" ? "#4F6EF7" : "#94A3B8"} />}
            placeholder="e.g. Apple Inc."
            value={manufacturer} onChange={setManufacturer}
            focused={focused === "mf"}
            onFocus={() => setFocused("mf")}
            onBlur={() => setFocused(null)}
          />

          {status && <Banner status={status} />}

          <div style={S.btnRow}>
            <button
              style={{ ...S.btn, ...(loading ? S.btnOff : {}) }}
              onClick={handleRegister}
              disabled={loading}
            >
              {loading ? <><Spin /> Processing…</> : <><FiCheckCircle size={15} /> Register Product</>}
            </button>
            <button style={S.btnGhost} onClick={reset}>Reset</button>
          </div>
        </div>
      </div>

      {/* ── RIGHT: QR ── */}
      <div style={S.qrPanel}>
        {qrData ? (
          <div style={S.qrCard}>
            <div style={S.qrHead}>
              <HiOutlineQrcode size={20} color="#4F6EF7" />
              <span style={S.qrTitle}>Product QR Code</span>
            </div>
            <div style={S.qrBox}>
              <QRCodeSVG
                value={qrData} size={180}
                bgColor="#ffffff" fgColor="#0F172A"
                level="H" style={{ borderRadius: 8 }}
              />
            </div>
            <div style={S.qrMeta}>
              <MetaRow label="Product ID"    value={productId} />
              <MetaRow label="Name"          value={name} />
              <MetaRow label="Manufacturer"  value={manufacturer} />
            </div>
            <p style={S.qrHint}>📱 Scan to verify product authenticity</p>
          </div>
        ) : (
          <div style={S.qrEmpty}>
            <div style={S.qrEmptyIcon}>
              <HiOutlineQrcode size={48} color="#CBD5E1" />
            </div>
            <p style={S.qrEmptyTitle}>QR Code will appear here</p>
            <p style={S.qrEmptyText}>
              Register a product to generate its blockchain-verified QR code
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── sub-components ── */

function Field({ label, icon, placeholder, value, onChange, focused, onFocus, onBlur }) {
  return (
    <div style={F.group}>
      <label style={F.label}>{label}</label>
      <div style={{ ...F.wrap, ...(focused ? F.wrapOn : {}) }}>
        {icon}
        <input
          style={F.input}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={onFocus}
          onBlur={onBlur}
        />
      </div>
    </div>
  )
}

function Banner({ status }) {
  const map = {
    success: { bg: "#ECFDF5", border: "#6EE7B7", color: "#065F46", icon: <FiCheckCircle size={15}/> },
    error:   { bg: "#FEF2F2", border: "#FECACA", color: "#991B1B", icon: <FiAlertCircle  size={15}/> },
    loading: { bg: "#EEF1FF", border: "#C7D2FE", color: "#3730A3", icon: <Spin /> },
  }
  const c = map[status.type]
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, padding:"12px 14px",
      borderRadius:10, background:c.bg, border:`1px solid ${c.border}`, color:c.color }}>
      {c.icon}
      <span style={{ fontSize:13, fontWeight:500 }}>{status.message}</span>
    </div>
  )
}

function MetaRow({ label, value }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
      <span style={{ fontSize:11, color:"#94A3B8", fontWeight:600 }}>{label}</span>
      <span style={{ fontSize:13, color:"#0F172A", fontWeight:700,
        maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
        {value}
      </span>
    </div>
  )
}

function Spin() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      style={{ animation:"spin 1s linear infinite" }}>
      <circle cx="12" cy="12" r="10" stroke="currentColor"
        strokeWidth="3" strokeDasharray="31.4" strokeLinecap="round" />
    </svg>
  )
}

/* ── styles ── */
const S = {
  wrapper: {
    display: "grid", gridTemplateColumns: "1fr 360px",
    gap: 24, alignItems: "start",
  },
  card: {
    background: "#fff", borderRadius: 20,
    boxShadow: "0 4px 24px rgba(79,110,247,0.09)",
    padding: 32, border: "1px solid #E8EDFF",
  },
  cardHead: { display:"flex", alignItems:"center", gap:14, marginBottom:28 },
  iconBox: {
    width:48, height:48, borderRadius:14, flexShrink:0,
    background: "linear-gradient(135deg,#EEF1FF,#E0E7FF)",
    display:"flex", alignItems:"center", justifyContent:"center",
  },
  cardTitle: {
    fontFamily:"'Syne',sans-serif", fontWeight:700,
    fontSize:20, color:"#0F172A",
  },
  cardSub: { fontSize:13, color:"#64748B", marginTop:2 },
  form: { display:"flex", flexDirection:"column", gap:18 },
  btnRow: { display:"flex", gap:12, marginTop:4 },
  btn: {
    flex:1, background:"linear-gradient(135deg,#4F6EF7,#7C3AED)",
    color:"#fff", border:"none", borderRadius:12,
    padding:"13px 20px", fontWeight:700, fontSize:15,
    cursor:"pointer", display:"flex", alignItems:"center",
    justifyContent:"center", gap:8,
    fontFamily:"'DM Sans',sans-serif",
    boxShadow:"0 3px 14px rgba(79,110,247,0.38)",
    transition:"all 0.2s",
  },
  btnOff: { opacity:0.65, cursor:"not-allowed" },
  btnGhost: {
    padding:"13px 20px", borderRadius:12,
    border:"1.5px solid #E2E8F0", background:"#fff",
    color:"#64748B", fontWeight:600, fontSize:14,
    cursor:"pointer", fontFamily:"'DM Sans',sans-serif",
    transition:"all 0.2s",
  },
  /* QR panel */
  qrPanel: { position:"sticky", top:88 },
  qrCard: {
    background:"#fff", borderRadius:20,
    boxShadow:"0 4px 24px rgba(79,110,247,0.09)",
    padding:28, border:"1px solid #E8EDFF",
  },
  qrHead: { display:"flex", alignItems:"center", gap:8, marginBottom:20 },
  qrTitle: {
    fontWeight:700, fontSize:16, color:"#0F172A",
    fontFamily:"'Syne',sans-serif",
  },
  qrBox: {
    display:"flex", justifyContent:"center",
    padding:"20px 0", background:"#F8FAFF",
    borderRadius:14, marginBottom:20, border:"1px solid #E8EDFF",
  },
  qrMeta: { display:"flex", flexDirection:"column", gap:10, marginBottom:16 },
  qrHint: {
    fontSize:12, color:"#64748B", textAlign:"center",
    padding:"9px 12px", background:"#F8FAFF", borderRadius:8,
  },
  qrEmpty: {
    background:"#fff", borderRadius:20,
    boxShadow:"0 4px 24px rgba(79,110,247,0.09)",
    padding:40, border:"1.5px dashed #CBD5E1",
    display:"flex", flexDirection:"column",
    alignItems:"center", textAlign:"center", gap:12,
  },
  qrEmptyIcon: {
    width:80, height:80, borderRadius:"50%",
    background:"#F1F5F9",
    display:"flex", alignItems:"center", justifyContent:"center",
  },
  qrEmptyTitle: { fontWeight:700, fontSize:16, color:"#334155" },
  qrEmptyText:  { fontSize:13, color:"#94A3B8", lineHeight:1.6 },
}

const F = {
  group: { display:"flex", flexDirection:"column", gap:6 },
  label: { fontSize:13, fontWeight:600, color:"#374151" },
  wrap: {
    display:"flex", alignItems:"center", gap:10,
    border:"1.5px solid #E2E8F0", borderRadius:12,
    padding:"0 14px", background:"#F8FAFF",
    transition:"all 0.2s",
  },
  wrapOn: {
    borderColor:"#4F6EF7", background:"#fff",
    boxShadow:"0 0 0 3px rgba(79,110,247,0.12)",
  },
  input: {
    flex:1, border:"none", background:"transparent",
    padding:"12px 0", fontSize:14, color:"#0F172A",
    fontFamily:"'DM Sans',sans-serif", outline:"none",
  },
}