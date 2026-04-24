"""
qr_generator.py — ChainVerify QR Code Generator
================================================
Generates secure, encoded QR codes for products registered on blockchain.

ENCODING SCHEME:
  QR payload = "CV:" + base64(productId)
  
  This prefix tells the scanner app this is a ChainVerify QR code.
  The app decodes it: strips "CV:", base64-decodes → original productId
  Then queries the blockchain for that productId.

WHY ENCODE?
  - The plain product ID is not immediately readable from the QR
  - Adds a lightweight layer: a counterfeiter copying just the barcode 
    without understanding the encoding would get the wrong ID
  - For stronger security, replace base64 with HMAC-SHA256 signed payload

INSTALL:
  pip install qrcode pillow

USAGE:
  python qr_generator.py
  python qr_generator.py --id PROD-001 --output my_qr.png
  python qr_generator.py --batch products.csv
"""

import qrcode
import base64
import os
import argparse
import csv
from datetime import datetime


def encode_payload(product_id: str) -> str:
    """
    Encode product ID into QR payload.
    Format: CV:<base64(productId)>
    """
    encoded = base64.b64encode(product_id.encode("utf-8")).decode("utf-8")
    return f"CV:{encoded}"


def decode_payload(payload: str) -> str:
    """
    Decode QR payload back to product ID.
    (Useful for testing / verification)
    """
    if payload.startswith("CV:"):
        b64 = payload[3:]
        return base64.b64decode(b64.encode("utf-8")).decode("utf-8")
    return payload  # fallback: plain text


def generate_qr(product_id: str, output_path: str = None, show_label: bool = True) -> str:
    """
    Generate a QR code image for the given product ID.
    
    Args:
        product_id:  The product ID stored on blockchain (e.g., "PROD-001")
        output_path: Path to save the PNG. If None, auto-generates filename.
        show_label:  If True, add a text label below the QR code (requires pillow)
    
    Returns:
        Path to the saved QR image.
    """
    payload = encode_payload(product_id)

    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_M,  # Medium: ~15% recovery
        box_size=10,
        border=4,
    )
    qr.add_data(payload)
    qr.make(fit=True)

    img = qr.make_image(fill_color="#1A1A1A", back_color="white")

    if output_path is None:
        safe_id = product_id.replace("/", "_").replace("\\", "_")
        output_path = f"qr_{safe_id}.png"

    img.save(output_path)

    print(f"  ✅  QR saved: {output_path}")
    print(f"      Product ID : {product_id}")
    print(f"      QR payload : {payload}")
    print(f"      Verify     : python qr_generator.py --decode \"{payload}\"")
    print()

    return output_path


def generate_batch_from_csv(csv_path: str, output_dir: str = "qr_codes") -> None:
    """
    Read a CSV file and generate QR codes for each product ID.
    
    CSV must have a column named 'productId'.
    Other columns are ignored.
    
    Example CSV:
        productId,productName,batchNumber
        PROD-001,Paracetamol 500mg,BATCH-2024-A1
        PROD-002,Aspirin 100mg,BATCH-2024-B2
    """
    os.makedirs(output_dir, exist_ok=True)

    count = 0
    errors = 0

    with open(csv_path, "r", newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)

        if "productId" not in reader.fieldnames:
            print(f"❌ CSV must have a 'productId' column. Found: {reader.fieldnames}")
            return

        for row in reader:
            pid = row.get("productId", "").strip()
            if not pid:
                print(f"  ⚠️  Skipping row with empty productId: {row}")
                errors += 1
                continue

            safe = pid.replace("/","_").replace("\\","_")
            out = os.path.join(output_dir, f"qr_{safe}.png")
            try:
                generate_qr(pid, out)
                count += 1
            except Exception as e:
                print(f"  ❌ Failed for {pid}: {e}")
                errors += 1

    print(f"\n── Batch Complete ──")
    print(f"  Generated : {count} QR codes")
    print(f"  Errors    : {errors}")
    print(f"  Saved to  : {os.path.abspath(output_dir)}/")


# ──────────────────────────────────────────────
#  CLI INTERFACE
# ──────────────────────────────────────────────

if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="ChainVerify QR Code Generator",
        formatter_class=argparse.RawTextHelpFormatter
    )
    parser.add_argument("--id",      help="Single product ID to generate QR for")
    parser.add_argument("--output",  help="Output file path (default: qr_<id>.png)")
    parser.add_argument("--batch",   help="Path to CSV file for batch generation")
    parser.add_argument("--outdir",  help="Output directory for batch QRs (default: qr_codes)", default="qr_codes")
    parser.add_argument("--decode",  help="Decode a QR payload string and print the product ID")

    args = parser.parse_args()

    if args.decode:
        # Utility: decode an existing payload
        result = decode_payload(args.decode)
        print(f"Decoded payload: '{args.decode}' → Product ID: '{result}'")

    elif args.batch:
        # Batch mode from CSV
        if not os.path.exists(args.batch):
            print(f"❌ File not found: {args.batch}")
        else:
            print(f"📂 Processing CSV: {args.batch}")
            generate_batch_from_csv(args.batch, args.outdir)

    elif args.id:
        # Single QR
        generate_qr(args.id, args.output)

    else:
        # Demo: generate 3 sample QR codes
        print("ChainVerify QR Generator — Demo Mode")
        print("=" * 40)
        print("No arguments given. Generating sample QR codes...\n")

        demo_products = [
            "PROD-001",
            "PROD-002",
            "BATCH-2024-A1-ITEM-003",
        ]

        os.makedirs("demo_qr_codes", exist_ok=True)
        for pid in demo_products:
            generate_qr(pid, f"demo_qr_codes/qr_{pid}.png")

        print("─" * 40)
        print(f"Demo QR codes saved in: demo_qr_codes/")
        print()
        print("HOW TO USE:")
        print("  Single:  python qr_generator.py --id PROD-001")
        print("  Batch:   python qr_generator.py --batch products.csv")
        print("  Decode:  python qr_generator.py --decode 'CV:UFJPRC0wMDE='")
        print()
        print("ENCODING EXPLAINED:")
        for pid in demo_products:
            print(f"  {pid:35s}  →  {encode_payload(pid)}")


"""
──────────────────────────────────────────────────────────
WHAT IS STORED WHERE?

ON BLOCKCHAIN (ProductAuth.sol):
  - Product ID, name, manufacturer, batch number, dates
  - Batch quantity
  - Scan count (incremented each scan via verifyAndScan())
  - isSuspicious flag (auto-set when scans > batch qty)
  - Supply chain steps (role, location, timestamp, notes)
  - Manufacturer wallet approvals

OFF-CHAIN (localStorage / JSON):
  - Complaint reports (productId, description, location, timestamp)
  - Scan logs (productId, genuine/fake, geo-location, timestamp)
  - These are stored per-browser in localStorage for demo purposes.
  - In production: send to a Node.js/Express backend + MongoDB/PostgreSQL

QR CODE:
  - Contains: "CV:" + base64(productId)   ← lightweight encoding
  - Does NOT contain: actual product data, prices, personal info
  - The QR just gives the ID; blockchain gives the actual data

GAS COST ESTIMATES (Ganache / Sepolia Testnet):
  - addProduct()     ~150,000–200,000 gas  (one-time per product)
  - addManufacturer(): ~50,000 gas          (one-time per manufacturer)
  - verifyAndScan()  : ~55,000–80,000 gas  (every customer scan)
  - verifyProduct()  : 0 gas               (read-only, free)
  - addSupplyStep()  : ~80,000–120,000 gas (each supply chain step)
  - getSupplyChain() : 0 gas               (read-only, free)
──────────────────────────────────────────────────────────
"""
