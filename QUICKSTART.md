# BlockAuth - Quick Start Guide

## 🚀 Super Quick Start (Windows)

Double-click `start.bat` - it will automatically:
1. Start the local blockchain
2. Deploy the smart contract
3. Start the backend server
4. Open the application in your browser

## 📋 Manual Start (Step by Step)

### Terminal 1: Start Blockchain
```bash
npx hardhat node
```
**Keep this running!** Copy the first account address and private key for later.

### Terminal 2: Deploy Contract
```bash
npm run deploy:local
```

### Terminal 3: Start Server
```bash
npm start
```

### Browser
Open: http://localhost:3000

## 🔑 Authorize Your First Manufacturer

After a manufacturer registers, authorize them:

```bash
curl -X POST http://localhost:3000/api/admin/authorize-manufacturer -H "Content-Type: application/json" -d "{\"manufacturerAddress\":\"MANUFACTURER_ADDRESS\",\"manufacturerName\":\"Company Name\",\"ownerPrivateKey\":\"OWNER_PRIVATE_KEY\"}"
```

Replace:
- `MANUFACTURER_ADDRESS` - from manufacturer registration
- `OWNER_PRIVATE_KEY` - from hardhat node (Account #0)

## 📖 Full Documentation

See README.md for complete documentation.
