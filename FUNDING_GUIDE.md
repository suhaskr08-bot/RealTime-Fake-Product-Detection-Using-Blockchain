# 💰 Funding Manufacturer Accounts Guide

## The Problem

When manufacturers register, they get a new blockchain address with **0 ETH**. They need ETH to pay gas fees when registering products on the blockchain.

**Error you might see:**
```
Sender doesn't have enough funds to send tx.
The sender's balance is: 0.
```

---

## Quick Solution

### Option 1: Use the Funding Script (Easiest)

Run this command to give a manufacturer 10 ETH:

```bash
node fund-manufacturer.js MANUFACTURER_ADDRESS
```

**Example:**
```bash
node fund-manufacturer.js 0x23ECc33c418939EAa50dDc311e78cE26EF107601
```

This transfers **10 ETH** from Hardhat Account #1 to the manufacturer.

---

### Option 2: Manual Transfer via Hardhat Console

```bash
npx hardhat console --network localhost
```

Then in the console:
```javascript
const [owner, account1] = await ethers.getSigners();

// Send 10 ETH to manufacturer
await account1.sendTransaction({
    to: "0x23ECc33c418939EAa50dDc311e78cE26EF107601",
    value: ethers.utils.parseEther("10.0")
});
```

---

### Option 3: Using MetaMask

If you have MetaMask set up:

1. **Switch to Account #1** (or any account with ETH)
2. Click **"Send"**
3. Enter manufacturer's address: `0x23ECc33c418939EAa50dDc311e78cE26EF107601`
4. Enter amount: `10 ETH`
5. Click **"Confirm"**

---

### Option 4: PowerShell Script

```powershell
# Install ethers if not already installed
npm install ethers

# Create and run funding script
$fundScript = @'
const ethers = require("ethers");
const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");
const wallet = new ethers.Wallet("0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d", provider);
wallet.sendTransaction({
    to: "0x23ECc33c418939EAa50dDc311e78cE26EF107601",
    value: ethers.utils.parseEther("10.0")
}).then(tx => tx.wait()).then(() => console.log("Funded!"));
'@

$fundScript | Out-File -FilePath "fund.js"
node fund.js
Remove-Item fund.js
```

---

## Understanding Gas Fees

### What are Gas Fees?
- Every blockchain transaction costs "gas"
- Gas is paid in ETH
- Registering a product ≈ 0.0001 - 0.001 ETH

### How Much ETH Do Manufacturers Need?
- **For testing:** 1-10 ETH (plenty for hundreds of products)
- **For production:** Depends on gas prices (usually 0.01-0.1 ETH is enough)

---

## Hardhat Test Accounts (All have 10,000 ETH)

You can use any of these accounts to fund manufacturers:

```javascript
// Account #1 (Default Funder)
Address:     0x70997970C51812dc3A010C7d01b50e0d17dc79C8
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d

// Account #2
Address:     0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
Private Key: 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a

// Account #3
Address:     0x90F79bf6EB2c4f870365E785982E1f101E93b906
Private Key: 0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6
```

---

## Complete Manufacturer Setup Workflow

```bash
# 1. Manufacturer registers (via website)
# System generates blockchain address with 0 ETH

# 2. Admin authorizes manufacturer
$body = @{
    manufacturerAddress = "0x23ECc33c418939EAa50dDc311e78cE26EF107601"
    manufacturerName = "acharya"
    ownerPrivateKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/admin/authorize-manufacturer" -Method POST -ContentType "application/json" -Body $body

# 3. Admin funds manufacturer
node fund-manufacturer.js 0x23ECc33c418939EAa50dDc311e78cE26EF107601

# 4. Manufacturer can now register products! ✅
```

---

## Checking Balance

### Via Script:
```javascript
const ethers = require('ethers');
const provider = new ethers.providers.JsonRpcProvider('http://127.0.0.1:8545');

provider.getBalance('0x23ECc33c418939EAa50dDc311e78cE26EF107601')
    .then(balance => console.log(ethers.utils.formatEther(balance) + ' ETH'));
```

### Via curl:
```bash
curl -X POST http://127.0.0.1:8545 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_getBalance","params":["0x23ECc33c418939EAa50dDc311e78cE26EF107601", "latest"],"id":1}'
```

---

## For Production (Real Networks)

On mainnet or testnets, manufacturers need to:

1. **Get their own ETH**
   - Buy from exchange (mainnet)
   - Use faucet (testnet)

2. **Import their private key to MetaMask**
   - MetaMask manages their balance
   - They pay their own gas fees

3. **System doesn't need to fund them**
   - Each user manages their own wallet

---

## Automated Funding (Optional Enhancement)

You could modify the backend to automatically fund new manufacturers:

Add to `backend/server.js` after manufacturer registration:

```javascript
// Auto-fund new manufacturers with 10 ETH
const { ethers } = require('ethers');
const provider = new ethers.providers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
const funderWallet = new ethers.Wallet(
    '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d',
    provider
);

// After creating manufacturer wallet
const tx = await funderWallet.sendTransaction({
    to: wallet.address,
    value: ethers.utils.parseEther('10.0')
});
await tx.wait();
```

---

## Summary

**Problem:** Manufacturer has 0 ETH, can't pay gas fees  
**Solution:** Transfer ETH from Hardhat test account  
**Command:** `node fund-manufacturer.js MANUFACTURER_ADDRESS`  
**Result:** Manufacturer can register products! ✅

---

**Next:** Manufacturer can now log in and register products on the blockchain!
