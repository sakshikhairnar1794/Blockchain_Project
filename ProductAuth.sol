// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * ProductAuthentication - Advanced Smart Contract
 * Features:
 *   - Product registration with batch quantity
 *   - Scan tracking (count + timestamps via events)
 *   - Anomaly detection (scan > batch qty = suspicious)
 *   - Supply chain step logging
 *   - Manufacturer role management (admin adds manufacturers)
 */

contract ProductAuthentication {

    // ─────────────────────────────────────────────
    //  DATA STRUCTURES
    // ─────────────────────────────────────────────

    struct Product {
        string  productId;          // Unique ID (we store the keccak256 hash of this on-chain)
        string  productName;
        string  manufacturerName;
        string  batchNumber;
        string  manufactureDate;
        string  expiryDate;
        uint256 batchQuantity;      // How many units in this batch
        uint256 scanCount;          // How many times this product has been scanned
        bool    isRegistered;
        bool    isSuspicious;       // Flagged if scans exceed batch quantity
        address registeredBy;       // Which manufacturer wallet added this
    }

    struct SupplyStep {
        string  role;       // e.g. "Manufacturer", "Warehouse", "Distributor", "Retailer"
        string  location;   // City/region
        string  timestamp;  // ISO string passed from frontend
        string  notes;      // Any extra info
    }

    // ─────────────────────────────────────────────
    //  STATE VARIABLES
    // ─────────────────────────────────────────────

    address public admin;

    // productId (plain string) => Product struct
    mapping(string => Product) private products;

    // productId => array of supply chain steps
    mapping(string => SupplyStep[]) private supplyChain;

    // Approved manufacturer wallets (admin adds these)
    mapping(address => bool) public isManufacturer;
    mapping(address => string) public manufacturerName;

    // ─────────────────────────────────────────────
    //  EVENTS  (cheap logging — stored on blockchain, not in state)
    // ─────────────────────────────────────────────

    event ProductAdded(
        string indexed productId,
        string productName,
        string manufacturerName,
        uint256 batchQuantity,
        uint256 timestamp
    );

    event ProductScanned(
        string indexed productId,
        uint256 scanCount,
        bool    isSuspicious,
        uint256 timestamp
    );

    event SupplyStepAdded(
        string indexed productId,
        string  role,
        string  location,
        uint256 timestamp
    );

    event ManufacturerAdded(address indexed wallet, string name);
    event SuspiciousActivity(string indexed productId, uint256 scanCount, uint256 batchQty);

    // ─────────────────────────────────────────────
    //  MODIFIERS
    // ─────────────────────────────────────────────

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    modifier onlyManufacturerOrAdmin() {
        require(
            msg.sender == admin || isManufacturer[msg.sender],
            "Not authorized: need manufacturer or admin role"
        );
        _;
    }

    // ─────────────────────────────────────────────
    //  CONSTRUCTOR
    // ─────────────────────────────────────────────

    constructor() {
        admin = msg.sender;
        // Admin is also a manufacturer by default (for testing)
        isManufacturer[msg.sender] = true;
        manufacturerName[msg.sender] = "Admin Manufacturer";
    }

    // ─────────────────────────────────────────────
    //  ADMIN FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @dev Admin adds a manufacturer wallet so they can register products
     * @param _wallet Ethereum address of the manufacturer
     * @param _name   Human-readable name of the manufacturer company
     */
    function addManufacturer(address _wallet, string memory _name) public onlyAdmin {
        isManufacturer[_wallet] = true;
        manufacturerName[_wallet] = _name;
        emit ManufacturerAdded(_wallet, _name);
    }

    function removeManufacturer(address _wallet) public onlyAdmin {
        isManufacturer[_wallet] = false;
    }

    // ─────────────────────────────────────────────
    //  PRODUCT REGISTRATION
    // ─────────────────────────────────────────────

    /**
     * @dev Register a product on the blockchain.
     *      Only admin or approved manufacturers can call this.
     * @param _productId       Unique product identifier (will be hashed in QR)
     * @param _productName     Human-readable name
     * @param _manufacturerName Company name
     * @param _batchNumber     Batch / lot number
     * @param _manufactureDate ISO date string
     * @param _expiryDate      ISO date string
     * @param _batchQuantity   Total units produced in this batch
     */
    function addProduct(
        string memory _productId,
        string memory _productName,
        string memory _manufacturerName,
        string memory _batchNumber,
        string memory _manufactureDate,
        string memory _expiryDate,
        uint256       _batchQuantity
    ) public onlyManufacturerOrAdmin {
        require(!products[_productId].isRegistered, "Product already registered");
        require(_batchQuantity > 0, "Batch quantity must be > 0");

        products[_productId] = Product({
            productId:        _productId,
            productName:      _productName,
            manufacturerName: _manufacturerName,
            batchNumber:      _batchNumber,
            manufactureDate:  _manufactureDate,
            expiryDate:       _expiryDate,
            batchQuantity:    _batchQuantity,
            scanCount:        0,
            isRegistered:     true,
            isSuspicious:     false,
            registeredBy:     msg.sender
        });

        // Add first supply chain step automatically
        supplyChain[_productId].push(SupplyStep({
            role:      "Manufacturer",
            location:  "Manufacturing Plant",
            timestamp: _manufactureDate,
            notes:     "Product registered on blockchain"
        }));

        emit ProductAdded(_productId, _productName, _manufacturerName, _batchQuantity, block.timestamp);
    }

    // ─────────────────────────────────────────────
    //  SCAN & VERIFICATION
    // ─────────────────────────────────────────────

    /**
     * @dev Called every time a customer scans a QR code.
     *      Records the scan, checks anomaly, emits event.
     *      Returns product info if genuine, empty strings if fake.
     */
    function verifyAndScan(string memory _productId)
        public
        returns (
            bool    isGenuine,
            string memory productName,
            string memory manufacturer,
            string memory batchNumber,
            string memory manufactureDate,
            string memory expiryDate,
            uint256 scanCount,
            bool    suspicious,
            uint256 batchQuantity
        )
    {
        Product storage p = products[_productId];

        if (!p.isRegistered) {
            // Product not found — fake
            emit ProductScanned(_productId, 0, false, block.timestamp);
            return (false, "", "", "", "", "", 0, false, 0);
        }

        // Increment scan count
        p.scanCount += 1;

        // Anomaly detection: if scans exceed batch quantity, flag suspicious
        if (p.scanCount > p.batchQuantity) {
            p.isSuspicious = true;
            emit SuspiciousActivity(_productId, p.scanCount, p.batchQuantity);
        }

        emit ProductScanned(_productId, p.scanCount, p.isSuspicious, block.timestamp);

        return (
            true,
            p.productName,
            p.manufacturerName,
            p.batchNumber,
            p.manufactureDate,
            p.expiryDate,
            p.scanCount,
            p.isSuspicious,
            p.batchQuantity
        );
    }

    /**
     * @dev Read-only verification (no scan count, no gas for customer)
     *      Use this for admin panel or previews
     */
    function verifyProduct(string memory _productId)
        public view
        returns (
            bool    isGenuine,
            string memory productName,
            string memory manufacturer,
            string memory batchNumber,
            string memory expiryDate,
            uint256 scanCount,
            bool    suspicious,
            uint256 batchQuantity
        )
    {
        Product memory p = products[_productId];
        if (!p.isRegistered) {
            return (false, "", "", "", "", 0, false, 0);
        }
        return (
            true,
            p.productName,
            p.manufacturerName,
            p.batchNumber,
            p.expiryDate,
            p.scanCount,
            p.isSuspicious,
            p.batchQuantity
        );
    }

    // ─────────────────────────────────────────────
    //  SUPPLY CHAIN
    // ─────────────────────────────────────────────

    /**
     * @dev Manufacturer/distributor adds a step to the supply chain log
     * @param _productId   Product this step belongs to
     * @param _role        "Warehouse" | "Distributor" | "Retailer" | etc.
     * @param _location    City or region
     * @param _timestamp   ISO date string from frontend
     * @param _notes       Any notes about this step
     */
    function addSupplyStep(
        string memory _productId,
        string memory _role,
        string memory _location,
        string memory _timestamp,
        string memory _notes
    ) public onlyManufacturerOrAdmin {
        require(products[_productId].isRegistered, "Product not found");

        supplyChain[_productId].push(SupplyStep({
            role:      _role,
            location:  _location,
            timestamp: _timestamp,
            notes:     _notes
        }));

        emit SupplyStepAdded(_productId, _role, _location, block.timestamp);
    }

    /**
     * @dev Returns all supply chain steps for a product
     *      Returns parallel arrays (Solidity can't return array of structs cleanly in older versions)
     */
    function getSupplyChain(string memory _productId)
        public view
        returns (
            string[] memory roles,
            string[] memory locations,
            string[] memory timestamps,
            string[] memory notes
        )
    {
        SupplyStep[] memory steps = supplyChain[_productId];
        uint256 len = steps.length;

        roles      = new string[](len);
        locations  = new string[](len);
        timestamps = new string[](len);
        notes      = new string[](len);

        for (uint256 i = 0; i < len; i++) {
            roles[i]      = steps[i].role;
            locations[i]  = steps[i].location;
            timestamps[i] = steps[i].timestamp;
            notes[i]      = steps[i].notes;
        }
    }

    // ─────────────────────────────────────────────
    //  HELPERS
    // ─────────────────────────────────────────────

    function getScanCount(string memory _productId) public view returns (uint256) {
        return products[_productId].scanCount;
    }

    function getAdmin() public view returns (address) {
        return admin;
    }
}

/*
─────────────────────────────────────────────────────────
DEPLOYMENT NOTES:
1. Open remix.ethereum.org
2. Paste this file as ProductAuth.sol
3. Compiler tab → Select 0.8.x → Compile
4. Deploy tab → Environment: Injected Provider (MetaMask + Ganache)
5. Click Deploy → confirm in MetaMask
6. Copy the CONTRACT ADDRESS shown after deployment
7. Copy the ABI from: Compile tab → Copy ABI button
   Paste both into app.js (CONTRACT_ADDRESS and CONTRACT_ABI)

GAS COST NOTES:
- addProduct()      : ~150,000–200,000 gas (writes to storage)
- verifyAndScan()   : ~50,000–80,000 gas  (writes scan count + emits event)
- verifyProduct()   : 0 gas               (pure read/view)
- addSupplyStep()   : ~80,000–100,000 gas (writes to storage array)
- getSupplyChain()  : 0 gas               (pure read/view)

ON-CHAIN vs OFF-CHAIN:
ON-CHAIN  : Product data, scan counts, suspicious flag, supply chain steps, manufacturer roles
OFF-CHAIN : Complaint reports (stored in browser localStorage / backend JSON)
            Scan location data (browser geolocation — NOT stored on chain due to privacy + gas cost)
            Bulk upload CSV (processed in browser before sending txns)
─────────────────────────────────────────────────────────
*/
