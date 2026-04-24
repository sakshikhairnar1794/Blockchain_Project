# ChainVerify — Complete Integration Guide
## Fake Product Identification by QR Code Using Blockchain
### Advanced Edition — Step-by-Step Deployment

---

## 📁 Project File Structure

```
chainverify/
├── ProductAuth.sol        ← Smart contract (deploy this on Remix)
├── index.html             ← Customer verification page (main)
├── manufacturer.html      ← Manufacturer dashboard
├── admin.html             ← Admin complaint + analytics dashboard
├── app.js                 ← Shared Web3 + blockchain logic
├── qr_generator.py        ← Python QR code generator (CLI)
├── sample_products.csv    ← Sample CSV for bulk upload testing
└── INTEGRATION_GUIDE.md   ← This file
```

---

## PHASE 1 — Tools Setup (Day 1)

### Step 1: Install Required Tools

1. **Node.js** — https://nodejs.org (install LTS version)
2. **Ganache** — https://trufflesuite.com/ganache
   - Download and install the desktop app
   - Open it → Click "QUICKSTART" → You'll see 10 test accounts with 100 ETH each
   - Note the RPC Server URL: usually `HTTP://127.0.0.1:7545`
3. **MetaMask** — Install the browser extension from https://metamask.io
4. **Python 3** (for QR generator) — https://python.org

### Step 2: MetaMask ↔ Ganache Connection

1. Open MetaMask → Click network dropdown → "Add network"
2. Fill in:
   - Network Name: `Ganache Local`
   - New RPC URL: `http://127.0.0.1:7545`
   - Chain ID: `1337`
   - Currency Symbol: `ETH`
3. Click Save
4. In Ganache → Click the key icon next to Account 1 → Copy the private key
5. In MetaMask → Click account icon → "Import Account" → Paste private key
6. You now have a test account with 100 fake ETH!

---

## PHASE 2 — Smart Contract Deployment (Day 2)

### Step 1: Open Remix IDE
- Go to https://remix.ethereum.org
- Create a new file: `ProductAuth.sol`
- Paste the entire content of `ProductAuth.sol`

### Step 2: Compile
- Click the **Solidity Compiler** tab (left sidebar)
- Select version **0.8.x**
- Click **Compile ProductAuth.sol**
- You should see a green checkmark

### Step 3: Deploy
- Click the **Deploy & Run Transactions** tab
- Environment: Select **"Injected Provider - MetaMask"**
- MetaMask will ask to connect → Approve it
- Ensure it says "Ganache Local" network
- Click **Deploy** → MetaMask popup → **Confirm**
- Wait a few seconds → Your contract appears under "Deployed Contracts"

### Step 4: Copy Critical Values

**Contract Address:**
- After deployment, copy the address shown (looks like `0xAbc123...`)
- Open `app.js` → Line 1: `const CONTRACT_ADDRESS = "0xYourContractAddressHere";`
- Replace with your actual address

**ABI (Application Binary Interface):**
- In Remix → Compile tab → scroll down → Click **"Copy ABI"** button
- Open `app.js` → Find `const CONTRACT_ABI = [...]`
- Replace the placeholder array with the copied ABI

> ⚠️ Both CONTRACT_ADDRESS and CONTRACT_ABI must be updated in `app.js`  
> The manufacturer.html and admin.html also include app.js, so they share these values automatically.

---

## PHASE 3 — Python QR Generator Setup (Day 3)

```bash
# Install required Python libraries
pip install qrcode pillow

# Test: generate a single QR code
python qr_generator.py --id PROD-001

# Generate multiple from CSV
python qr_generator.py --batch sample_products.csv

# Demo mode (generates 3 sample QR codes)
python qr_generator.py
```

The generated QR codes contain: `CV:UFJPRC0wMDE=` (encoded format)
When scanned by the app, it decodes to: `PROD-001`

---

## PHASE 4 — Testing Everything (Day 4–5)

### Test 1: Add a Product via Manufacturer Dashboard
1. Open `manufacturer.html` in browser
2. MetaMask auto-connects
3. Fill in product form (use `PROD-001` as Product ID)
4. Click "Register on Blockchain"
5. Confirm the MetaMask transaction
6. Wait ~10 seconds → You'll see "✅ Product registered!"

### Test 2: Generate QR Code
1. After adding product, app auto-switches to QR Codes tab
2. Your product ID is pre-filled → Click "Generate QR Codes"
3. Download the QR image

### Test 3: Verify via Customer Page
1. Open `index.html` in browser
2. Click "Start Camera Scanner" → Point at the QR code
   - OR type `PROD-001` manually → Click Verify
3. MetaMask popup → Confirm (this records the scan on blockchain)
4. You should see ✅ GENUINE with all product details
5. Check the supply chain section below

### Test 4: Test Fake Product
1. In `index.html`, type `FAKE-999` → Click Verify
2. You should see ❌ FAKE / UNREGISTERED PRODUCT

### Test 5: Test Anomaly Detection
1. Add a product with batch quantity = 5
2. Scan it more than 5 times
3. On the 6th scan → ⚠️ Anomaly Detected warning appears
4. The `isSuspicious` flag is now set to `true` on the blockchain

### Test 6: Report Fake Product
1. On the verification result, click "🚨 Report Suspicious Product"
2. Fill description → Submit
3. Open `admin.html` → Complaints tab → Your report appears

### Test 7: Bulk CSV Upload
1. Open `manufacturer.html` → "Bulk CSV Upload" tab
2. Click the drop zone → Select `sample_products.csv`
3. Preview table shows all 5 products
4. Click "Upload All to Blockchain"
5. Approve each MetaMask transaction (or use Ganache auto-confirm)

---

## 📊 What is Stored Where?

| Data | Storage | Why |
|------|---------|-----|
| Product details (name, manufacturer, batch) | **ON-CHAIN** (blockchain) | Immutable, tamper-proof |
| Batch quantity | **ON-CHAIN** | Needed for anomaly detection |
| Scan count | **ON-CHAIN** | Integrity — can't be faked |
| Suspicious flag | **ON-CHAIN** | Permanent alert |
| Supply chain steps | **ON-CHAIN** | Full audit trail |
| Manufacturer wallet approvals | **ON-CHAIN** | Role-based access |
| Complaint reports | **OFF-CHAIN** (localStorage) | Not needed on-chain, saves gas |
| Scan location data | **OFF-CHAIN** (localStorage) | Privacy + gas savings |
| CSV upload data | **OFF-CHAIN** (processed in browser) | Temporary processing |

---

## ⛽ Gas Cost Reference

| Function | Gas | When Called |
|----------|-----|-------------|
| `addProduct()` | ~150,000–200,000 | Once per product |
| `addManufacturer()` | ~50,000 | Once per manufacturer |
| `verifyAndScan()` | ~55,000–80,000 | Every customer scan |
| `verifyProduct()` | **0** (view) | Read-only, free |
| `addSupplyStep()` | ~80,000–120,000 | Each supply step |
| `getSupplyChain()` | **0** (view) | Read-only, free |

On Ganache (test): all gas uses fake ETH, no real cost.
On Sepolia testnet: get free test ETH from https://sepoliafaucet.com

---

## 🔐 QR Code Encoding Explained

```
Product ID:  PROD-001
↓ base64 encode
Encoded:     UFJPRC0wMDE=
↓ add prefix
QR Payload:  CV:UFJPRC0wMDE=
```

**In the QR code scanner (app.js → decodeQRPayload function):**
```javascript
// Input: "CV:UFJPRC0wMDE="
// Step 1: Check prefix
if (payload.startsWith("CV:")) {
  // Step 2: Strip prefix
  const b64 = payload.slice(3); // "UFJPRC0wMDE="
  // Step 3: Decode base64
  return atob(b64); // "PROD-001"
}
```

**In Python generator (qr_generator.py → encode_payload function):**
```python
# Input: "PROD-001"
encoded = base64.b64encode(b"PROD-001").decode() # "UFJPRC0wMDE="
return f"CV:{encoded}" # "CV:UFJPRC0wMDE="
```

---

## 🔴 Known Limitations

1. **MetaMask required** — Every scan that calls `verifyAndScan()` requires MetaMask confirmation.  
   *Workaround: Use `verifyProduct()` (read-only, no MetaMask popup) for customer scans.*

2. **Ethereum throughput** — Mainnet handles ~15 transactions/sec. Not suitable for millions of scans.  
   *Future: Use Polygon (Layer 2) or Hyperledger for enterprise.*

3. **Off-chain complaints** — Complaint data in localStorage is browser-specific. Not truly shared.  
   *Future: Add Node.js + Express backend + MongoDB to persist complaints.*

4. **QR encoding** — base64 is not encryption. It's obfuscation.  
   *Future: Use HMAC-SHA256 signed payload with a manufacturer secret key.*

5. **Admin wallet private key** — If the admin loses their MetaMask key, no new manufacturers can be added.  
   *Future: Multi-signature admin (3-of-5 keys required).*

6. **No product deletion** — Once on blockchain, product data cannot be deleted (by design).  
   *This is a feature, not a bug — immutability is the point.*

---

## ❓ Expert Questions & Model Answers

**Q: Why not just use a centralized database?**  
A: A centralized DB can be hacked, edited, or deleted by a single entity. Blockchain is decentralized — no single party controls it. Data is cryptographically linked in blocks. Altering even one record would require changing every subsequent block AND controlling 51% of the network — practically impossible.

**Q: Can a counterfeiter copy the QR code?**  
A: Copying the QR only copies the product ID. The blockchain record was written by the verified manufacturer's wallet. A counterfeiter cannot add a fake entry without the admin's private key, and cannot alter existing records. The QR gives them the key (product ID) but the lock (blockchain record) is immutable.

**Q: What is keccak256 / why not use it in QR?**  
A: keccak256 is a one-way hash function used in Ethereum. We could hash the product ID before storing → then the QR would contain the hash. This means even if someone decodes the QR, they only see an unrecognizable hash, not the original ID. We chose base64 for simplicity; keccak256 would be used in production.

**Q: What is gas and why does it cost?**  
A: Gas is a fee paid in ETH to compensate validators who process transactions on the Ethereum network. Read-only operations (verifyProduct) cost nothing. Write operations (addProduct, verifyAndScan) cost gas because they change blockchain state.

**Q: What is an event in Solidity?**  
A: Events are cheap logging mechanisms. When `emit ProductScanned(...)` runs, it writes to the transaction log (not contract storage) — about 10x cheaper than storing in a mapping. Our frontend/admin can query all past `ProductScanned` events to see the full scan history.

**Q: How is this different from a hologram?**  
A: Holograms can be physically replicated by counterfeiters with the right equipment. Our QR codes are mathematically linked to an immutable blockchain record. Even if the QR image is duplicated, the underlying blockchain record cannot be modified or faked.

**Q: What is the difference between public and private blockchain?**  
A: Public (Ethereum): anyone can participate, fully transparent, decentralized. Private (Hyperledger): only approved parties join, faster, cheaper, suitable for B2B supply chains where full public transparency is not desired. Our demo uses public Ethereum testnet; production for a pharma company might use Hyperledger.

---

## 🚀 Deployment to Public Testnet (Sepolia)

1. In MetaMask → Add Network → Sepolia Testnet (ChainID: 11155111)
2. Get free test ETH: https://sepoliafaucet.com (paste your wallet address)
3. In Remix → Deploy → Environment: "Injected Provider" → Select Sepolia
4. Deploy → Your contract is now on a real public blockchain
5. Find it on https://sepolia.etherscan.io with your contract address
6. Update CONTRACT_ADDRESS in app.js with the new Sepolia address

---

*ChainVerify Advanced Edition — Built for Computer Engineering Blockchain Project*
