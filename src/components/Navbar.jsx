import { FiShield } from "react-icons/fi"

export default function Navbar({ account, onConnect }) {
  const short = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : null

  return (
    <nav style={S.nav}>
      <div style={S.inner}>

        {/* Brand */}
        <div style={S.brand}>
          <div style={S.logoBox}>
            <FiShield size={20} color="#4F6EF7" />
          </div>
          <div>
            <div style={S.brandName}>ChainVerify</div>
            <div style={S.brandSub}>Blockchain Product Registry</div>
          </div>
        </div>

        {/* Right */}
        {account ? (
          <div style={S.pill}>
            <div style={S.dot} />
            <span style={S.addr}>{short}</span>
          </div>
        ) : (
          <button style={S.btn} onClick={onConnect}>
            Connect Wallet
          </button>
        )}
      </div>
    </nav>
  )
}

const S = {
  nav: {
    background: "#fff",
    borderBottom: "1px solid #E8EDFF",
    position: "sticky", top: 0, zIndex: 100,
    boxShadow: "0 2px 16px rgba(79,110,247,0.08)",
  },
  inner: {
    maxWidth: 1100, margin: "0 auto",
    padding: "0 24px", height: 68,
    display: "flex", alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { display: "flex", alignItems: "center", gap: 12 },
  logoBox: {
    width: 42, height: 42, borderRadius: 12,
    background: "linear-gradient(135deg,#EEF1FF,#E0E7FF)",
    display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 2px 8px rgba(79,110,247,0.18)",
  },
  brandName: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700, fontSize: 20,
    color: "#0F172A", letterSpacing: "-0.3px",
  },
  brandSub: { fontSize: 11, color: "#94A3B8", fontWeight: 500, marginTop: -1 },
  pill: {
    display: "flex", alignItems: "center", gap: 8,
    background: "#ECFDF5", border: "1px solid #A7F3D0",
    borderRadius: 999, padding: "7px 16px",
  },
  dot: {
    width: 8, height: 8, borderRadius: "50%",
    background: "#059669",
    boxShadow: "0 0 0 2px #A7F3D0",
    animation: "pulse 2s infinite",
  },
  addr: {
    fontSize: 13, fontWeight: 700,
    color: "#059669", fontFamily: "monospace",
  },
  btn: {
    background: "linear-gradient(135deg,#4F6EF7 0%,#7C3AED 100%)",
    color: "#fff", border: "none", borderRadius: 999,
    padding: "9px 22px", fontWeight: 700, fontSize: 14,
    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
    boxShadow: "0 3px 14px rgba(79,110,247,0.40)",
    transition: "all 0.2s",
  },
}