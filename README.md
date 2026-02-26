# BlockAuth - Blockchain Product Authentication System

A decentralized product authentication system built on Ethereum blockchain to combat counterfeiting. This solution provides secure product registration, duplicate prevention, and enables consumers to independently verify product authenticity.

## 🎯 Features

- **Blockchain-Based Verification**: Immutable product records on Ethereum
- **Smart Contract Security**: Solidity-based access control and duplicate prevention
- **QR Code Generation**: Easy product identification and verification
- **Manufacturer Dashboard**: Register and manage products
- **Consumer Verification**: Scan QR codes or enter product IDs
- **Real-time Authentication**: Instant blockchain verification
- **RESTful API**: Backend API for all blockchain operations

## 🏗️ Architecture

```
┌─────────────────┐
│   Frontend      │  HTML/CSS/JavaScript
│   (Public)      │  QR Scanner, Forms, UI
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Backend API   │  Express.js + Node.js
│   (Server.js)   │  Authentication, Routing
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌─────────────────┐
│SQLite  │ │  Blockchain     │
│Database│ │  (Ethereum)     │
│        │ │  Smart Contract │
└────────┘ └─────────────────┘
```

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **npm** (v7 or higher)
- **Git** (optional, for cloning)

## 🚀 Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages:
- Hardhat (Ethereum development environment)
- Ethers.js (Blockchain interaction)
- Express (Web server)
- SQLite (Database)
- And other dependencies

### 2. Compile Smart Contract

```bash
npx hardhat compile
```

This compiles the Solidity smart contract and generates artifacts.

### 3. Start Local Blockchain

Open a **new terminal** and run:

```bash
npx hardhat node
```

Keep this terminal running. This starts a local Ethereum blockchain with 20 pre-funded test accounts.

### 4. Deploy Smart Contract

In a **different terminal**, deploy the contract to the local blockchain:

```bash
npm run deploy:local
```

This will:
- Deploy the ProductAuthentication contract
- Save the contract address to `backend/contract-address.json`
- Save the ABI to `backend/ProductAuthentication.json`

**Important**: Copy the contract owner address (first account) from the deployment output. You'll need it for authorizing manufacturers.

### 5. Start Backend Server

```bash
npm start
```

The server will start on `http://localhost:3000`

## 📖 Usage Guide

### For System Administrator

After deployment, you need to authorize manufacturers on the blockchain. You can do this via the API:

```bash
# Replace with actual values
curl -X POST http://localhost:3000/api/admin/authorize-manufacturer \
  -H "Content-Type: application/json" \
  -d '{
    "manufacturerAddress": "0x...",
    "manufacturerName": "Manufacturer Name",
    "ownerPrivateKey": "0x..."
  }'
```

**Owner Private Key**: Use the private key from the first account shown when you ran `npx hardhat node`.

### For Manufacturers

1. **Register**:
   - Go to `http://localhost:3000/manufacturer-dashboard.html`
   - Fill in the registration form
   - Note down your blockchain address

2. **Get Authorized**:
   - Contact the system administrator with your blockchain address
   - Admin will authorize you on the blockchain

3. **Register Products**:
   - Log in to the dashboard
   - Fill in product details (ID, name, description, etc.)
   - Click "Register Product on Blockchain"
   - QR code will be generated automatically

4. **Download QR Codes**:
   - View generated QR codes
   - Download and attach to products

### For Consumers

1. **Verify Products**:
   - Go to `http://localhost:3000/consumer-verify.html`
   - Choose verification method:
     - **Scan QR Code**: Use device camera
     - **Manual Entry**: Type product ID

2. **View Results**:
   - ✅ **Authentic**: See full product details from blockchain
   - ⚠️ **Counterfeit**: Product not found warning

## 🧪 Testing

Run the smart contract test suite:

```bash
npm test
```

This runs comprehensive tests covering:
- Manufacturer registration and authorization
- Product registration and duplicate prevention
- Product verification
- Access control
- Edge cases

## 📁 Project Structure

```
blockchain-product-authentication/
├── contracts/
│   └── ProductAuthentication.sol    # Smart contract
├── scripts/
│   └── deploy.js                    # Deployment script
├── test/
│   └── ProductAuthentication.test.js # Contract tests
├── backend/
│   ├── server.js                    # Express API server
│   ├── blockchain.js                # Blockchain integration
│   ├── database.js                  # SQLite database
│   ├── auth.js                      # JWT authentication
│   ├── contract-address.json        # Deployed contract address
│   └── ProductAuthentication.json   # Contract ABI
├── public/
│   ├── index.html                   # Landing page
│   ├── manufacturer-dashboard.html  # Manufacturer interface
│   ├── consumer-verify.html         # Verification page
│   ├── styles.css                   # Styling
│   └── app.js                       # Frontend JavaScript
├── hardhat.config.js                # Hardhat configuration
├── package.json                     # Dependencies
├── .env                             # Environment variables
└── README.md                        # This file
```

## 🌐 API Endpoints

### Manufacturer Endpoints

- `POST /api/manufacturer/register` - Register new manufacturer
- `POST /api/manufacturer/login` - Login
- `GET /api/manufacturer/profile` - Get profile (authenticated)

### Product Endpoints

- `POST /api/products/register` - Register product (authenticated)
- `GET /api/products/my-products` - Get all products (authenticated)
- `GET /api/products/verify/:productId` - Verify product (public)

### Admin Endpoints

- `POST /api/admin/authorize-manufacturer` - Authorize manufacturer on blockchain

## 🔧 Configuration

### Environment Variables

Edit `.env` file:

```env
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545
PORT=3000
JWT_SECRET=your_jwt_secret_here
NETWORK=localhost
```

### For Testnet Deployment

1. Update `hardhat.config.js` with testnet configuration
2. Get testnet ETH from faucet
3. Update `.env` with testnet RPC URL and private key
4. Deploy: `npx hardhat run scripts/deploy.js --network sepolia`

## 🚨 Common Issues & Solutions

### Issue: "Contract address not found"
**Solution**: Make sure you've deployed the contract with `npm run deploy:local`

### Issue: "Only authorized manufacturers can perform this action"
**Solution**: Contact admin to authorize your blockchain address

### Issue: "Product already exists"
**Solution**: Each product ID must be unique. Use a different ID.

### Issue: Camera access denied
**Solution**: Grant camera permissions in browser settings or use manual entry

### Issue: "Connection refused" on API calls
**Solution**: Make sure the backend server is running (`npm start`)

## 🔐 Security Considerations

- **Private Keys**: Never commit private keys to version control
- **JWT Secret**: Change the default JWT secret in production
- **Access Control**: Only contract owner can authorize manufacturers
- **Immutability**: Product data cannot be modified after registration
- **Gas Optimization**: Smart contract is optimized for lower gas fees

## 📊 Sample Workflow

```bash
# Terminal 1: Start blockchain
npx hardhat node

# Terminal 2: Deploy contract
npm run deploy:local

# Terminal 3: Start server
npm start

# Browser:
# 1. Open http://localhost:3000
# 2. Register as manufacturer
# 3. Get authorized by admin (via API)
# 4. Register products
# 5. Verify products
```

## 🎨 Technology Stack

- **Blockchain**: Ethereum, Solidity 0.8.20
- **Smart Contract Framework**: Hardhat
- **Blockchain Library**: Ethers.js
- **Backend**: Node.js, Express.js
- **Database**: SQLite
- **Authentication**: JWT
- **Frontend**: HTML5, CSS3, JavaScript
- **QR Code**: QRCode.js, HTML5-QRCode

## 📝 License

MIT License - See LICENSE file for details

## 👥 Contributors

Built for combating counterfeiting and protecting consumers worldwide.

## 📞 Support

For issues and questions:
- Review this README
- Check the troubleshooting section
- Review smart contract tests for examples
- Check browser console for errors
- Check server logs for backend issues

## 🚀 Next Steps

After setup:
1. ✅ Test the smart contract
2. ✅ Deploy to local blockchain
3. ✅ Start the server
4. ✅ Register a test manufacturer
5. ✅ Authorize the manufacturer (as admin)
6. ✅ Register test products
7. ✅ Verify products work
8. 🎯 Deploy to testnet (optional)
9. 🎯 Deploy to mainnet (production)

---

**Note**: This system is designed for development and testing. For production deployment, ensure proper security audits, gas optimization, and compliance with regulations.
