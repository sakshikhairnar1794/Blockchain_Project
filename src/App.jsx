import { useState, useEffect } from "react"
import { ethers } from "ethers"
import Navbar from "./components/Navbar"
import RegisterProduct from "./components/RegisterProduct"
import VerifyProduct from "./components/VerifyProduct"
import { FiShield, FiPlusCircle, FiSearch } from "react-icons/fi"

// ⚠️ PASTE YOUR CONTRACT ADDRESS HERE after deploying in Remix
const CONTRACT_ADDRESS = "0x1e1e7791ab0Db1408891A5231F8d5487FB107179"

const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "string",
        "name": "productId",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "manufacturer",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "ProductRegistered",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_productId",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_name",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_manufacturer",
        "type": "string"
      }
    ],
    "name": "registerProduct",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "admin",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAdmin",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalProducts",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "productIds",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_productId",
        "type": "string"
      }
    ],
    "name": "verifyProduct",
    "outputs": [
      {
        "internalType": "bool",
        "name": "isGenuine",
        "type": "bool"
      },
      {
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "manufacturer",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
]

export default function App() {
  const [account, setAccount] = useState(null)
  const [contract, setContract] = useState(null)
  const [activeTab, setActiveTab] = useState("register")
  const [totalProducts, setTotalProducts] = useState(0)
  const [adminAddress, setAdminAddress] = useState("")

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask not found! Please install MetaMask extension.")
      return
    }
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" })
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const c = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
      setAccount(accounts[0])
      setContract(c)
      const total = await c.getTotalProducts()
      setTotalProducts(Number(total))
      const admin = await c.getAdmin()
      setAdminAddress(admin.toLowerCase())
    } catch (err) {
      console.error("Wallet connection failed:", err)
    }
  }

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        if (accounts.length === 0) {
          setAccount(null)
          setContract(null)
        } else {
          connectWallet()
        }
      })
    }
  }, [])

  const isAdmin = account && adminAddress && account.toLowerCase() === adminAddress

  return (
    <div style={S.root}>
      <Navbar account={account} onConnect={connectWallet} />

      <main style={S.main}>

        {/* ── HERO ── */}
        <div style={S.hero}>
          {/* decorative circles */}
          <div style={S.circle1} />
          <div style={S.circle2} />

          <div style={S.heroInner}>
            <div style={S.heroLeft}>
              <div style={S.heroBadge}>
                <FiShield size={12} />
                <span>Blockchain Secured</span>
              </div>
              <h1 style={S.heroTitle}>
                Product Authentication
                <br />
                <span style={S.heroAccent}>Powered by Blockchain</span>
              </h1>
              <p style={S.heroText}>
                Register and verify product authenticity using tamper-proof
                blockchain technology. Every registered product gets a unique
                QR code for instant verification.
              </p>
            </div>

            <div style={S.statsGrid}>
              <StatCard
                value={totalProducts}
                label="Products Registered"
                icon={<FiPlusCircle size={20} color="#A5F3FC" />}
                valueColor="#A5F3FC"
              />
              <StatCard
                value={account ? "Connected" : "Disconnected"}
                label="Wallet Status"
                icon={<FiShield size={20} color={account ? "#6EE7B7" : "#FCA5A5"} />}
                valueColor={account ? "#6EE7B7" : "#FCA5A5"}
              />
              <StatCard
                value={isAdmin ? "Admin" : account ? "Viewer" : "—"}
                label="Your Role"
                icon={<FiShield size={20} color="#DDD6FE" />}
                valueColor="#DDD6FE"
              />
            </div>
          </div>
        </div>

        {/* ── WALLET WARNING ── */}
        {!account && (
          <div style={S.walletWarning}>
            <span>🔗 Connect your MetaMask wallet to register or verify products</span>
            <button style={S.warningBtn} onClick={connectWallet}>Connect Wallet</button>
          </div>
        )}

        {/* ── ADMIN WARNING ── */}
        {account && !isAdmin && activeTab === "register" && (
          <div style={S.adminWarning}>
            ⚠️ Only the contract admin can register products. You are connected as a viewer.
            Switch to the wallet that deployed the contract to register.
          </div>
        )}

        {/* ── TABS ── */}
        <div style={S.tabsWrapper}>
          <div style={S.tabs}>
            <button
              style={{ ...S.tab, ...(activeTab === "register" ? S.tabActive : {}) }}
              onClick={() => setActiveTab("register")}
            >
              <FiPlusCircle size={15} />
              Register Product
            </button>
            <button
              style={{ ...S.tab, ...(activeTab === "verify" ? S.tabActive : {}) }}
              onClick={() => setActiveTab("verify")}
            >
              <FiSearch size={15} />
              Verify Product
            </button>
          </div>
        </div>

        {/* ── CONTENT ── */}
        {activeTab === "register"
          ? <RegisterProduct contract={contract} account={account} />
          : <VerifyProduct contract={contract} />
        }
      </main>

      <footer style={S.footer}>
        ChainVerify — Built on Ethereum Blockchain · {new Date().getFullYear()}
      </footer>

      <style>{`
        @keyframes spin { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        * { box-sizing: border-box; }
        @media (max-width:768px) {
          .hero-inner  { flex-direction: column !important; }
          .stats-grid  { grid-template-columns: 1fr 1fr !important; }
          .reg-wrapper { grid-template-columns: 1fr !important; }
          .info-grid   { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

/* ── StatCard ── */
function StatCard({ value, label, icon, valueColor }) {
  return (
    <div style={S.statCard}>
      <div style={S.statIconBox}>{icon}</div>
      <div style={{ ...S.statValue, color: valueColor }}>{value}</div>
      <div style={S.statLabel}>{label}</div>
    </div>
  )
}

/* ══════════════════════════════════════════
   STYLES
══════════════════════════════════════════ */
const S = {
  root: { minHeight: "100vh", display: "flex", flexDirection: "column", background: "#F0F4FF" },

  main: { flex: 1, maxWidth: 1100, margin: "0 auto", width: "100%", padding: "32px 24px" },

  /* hero */
  hero: {
    background: "linear-gradient(135deg, #2D3FC7 0%, #7B22CE 100%)",
    borderRadius: 24,
    padding: "44px 40px 40px",
    marginBottom: 28,
    position: "relative",
    overflow: "hidden",
    boxShadow: "0 12px 48px rgba(59,79,215,0.40)",
  },
  circle1: {
    position: "absolute", top: -60, right: -60,
    width: 280, height: 280, borderRadius: "50%",
    background: "rgba(255,255,255,0.06)", pointerEvents: "none",
  },
  circle2: {
    position: "absolute", bottom: -80, right: 120,
    width: 200, height: 200, borderRadius: "50%",
    background: "rgba(255,255,255,0.04)", pointerEvents: "none",
  },
  heroInner: {
    position: "relative", zIndex: 1,
    display: "flex", alignItems: "center",
    gap: 40, flexWrap: "wrap",
  },
  heroLeft: { flex: 1, minWidth: 280 },
  heroBadge: {
    display: "inline-flex", alignItems: "center", gap: 6,
    background: "rgba(255,255,255,0.18)",
    border: "1px solid rgba(255,255,255,0.32)",
    borderRadius: 999, padding: "5px 14px",
    fontSize: 12, fontWeight: 700, color: "#fff",
    marginBottom: 18, letterSpacing: 0.4,
  },
  heroTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 38, fontWeight: 800, lineHeight: 1.2,
    color: "#FFFFFF",
    marginBottom: 14,
    textShadow: "0 2px 16px rgba(0,0,0,0.20)",
  },
  heroAccent: { color: "#A5F3FC" },
  heroText: {
    fontSize: 15, color: "rgba(255,255,255,0.82)",
    maxWidth: 480, lineHeight: 1.75,
  },

  /* stats */
  statsGrid: {
    display: "grid", gridTemplateColumns: "repeat(3,1fr)",
    gap: 14, minWidth: 300, flex: "0 0 auto",
  },
  statCard: {
    background: "rgba(255,255,255,0.13)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    borderRadius: 16, padding: "18px 20px",
    border: "1px solid rgba(255,255,255,0.22)",
    display: "flex", flexDirection: "column", gap: 8,
  },
  statIconBox: {
    width: 38, height: 38, borderRadius: 10,
    background: "rgba(255,255,255,0.15)",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  statValue: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800, fontSize: 22, lineHeight: 1,
  },
  statLabel: {
    fontSize: 11, color: "rgba(255,255,255,0.60)",
    fontWeight: 600, letterSpacing: 0.3, textTransform: "uppercase",
  },

  /* warnings */
  walletWarning: {
    background: "#EEF1FF", border: "1.5px solid #C7D2FE",
    borderRadius: 14, padding: "14px 20px", marginBottom: 20,
    display: "flex", alignItems: "center", justifyContent: "space-between",
    fontSize: 14, color: "#3730A3", fontWeight: 500, flexWrap: "wrap", gap: 10,
  },
  warningBtn: {
    background: "#4F6EF7", color: "#fff", border: "none",
    borderRadius: 8, padding: "8px 18px",
    fontWeight: 600, fontSize: 13, cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
  },
  adminWarning: {
    background: "#FFFBEB", border: "1.5px solid #FDE68A",
    borderRadius: 14, padding: "12px 20px", marginBottom: 20,
    fontSize: 13, color: "#92400E", fontWeight: 500,
  },

  /* tabs */
  tabsWrapper: { marginBottom: 22 },
  tabs: {
    display: "inline-flex", background: "#fff",
    border: "1.5px solid #E2E8F0", borderRadius: 14,
    padding: 5, gap: 4,
    boxShadow: "0 2px 12px rgba(79,110,247,0.08)",
  },
  tab: {
    display: "flex", alignItems: "center", gap: 8,
    padding: "10px 22px", borderRadius: 10,
    border: "none", background: "transparent",
    fontSize: 14, fontWeight: 600, cursor: "pointer",
    color: "#64748B", fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s",
  },
  tabActive: {
    background: "linear-gradient(135deg,#4F6EF7,#7C3AED)",
    color: "#fff",
    boxShadow: "0 2px 12px rgba(79,110,247,0.38)",
  },

  footer: {
    textAlign: "center", padding: "20px",
    fontSize: 12, color: "#94A3B8",
    borderTop: "1px solid #E2E8F0", background: "#fff",
  },
}