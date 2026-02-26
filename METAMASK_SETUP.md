# 🦊 MetaMask Setup Guide for BlockAuth

## Overview

MetaMask allows you to interact with your local Hardhat blockchain directly from your browser. This guide shows you how to:
1. Add the Hardhat local network to MetaMask
2. Import test accounts with ETH
3. Connect to your BlockAuth application

---

## Step 1: Install MetaMask

If you don't have MetaMask installed:

1. Visit: https://metamask.io/download/
2. Install the browser extension for Chrome, Firefox, or Brave
3. Create a new wallet or import existing one
4. **Save your seed phrase securely!**

---

## Step 2: Add Hardhat Local Network to MetaMask

### Method 1: Manual Addition (Recommended)

1. **Open MetaMask** extension in your browser
2. Click the **network dropdown** at the top (currently shows "Ethereum Mainnet")
3. Click **"Add Network"** or **"Add a network manually"**
4. Fill in the following details:

```
Network Name:           Hardhat Local
New RPC URL:            http://127.0.0.1:8545
Chain ID:               1337
Currency Symbol:        ETH
Block Explorer URL:     (leave blank)
```

**Visual Guide:**
```
┌─────────────────────────────────────┐
│ Add a network manually              │
├─────────────────────────────────────┤
│ Network Name                        │
│ [Hardhat Local____________]         │
│                                     │
│ New RPC URL                         │
│ [http://127.0.0.1:8545____]         │
│                                     │
│ Chain ID                            │
│ [1337_____________________]         │
│                                     │
│ Currency Symbol                     │
│ [ETH______________________]         │
│                                     │
│ Block Explorer URL (Optional)       │
│ [_________________________]         │
│                                     │
│         [Save]  [Cancel]            │
└─────────────────────────────────────┘
```

5. Click **"Save"**
6. MetaMask will switch to **"Hardhat Local"** network
7. You should see "0 ETH" in your balance (we'll fix this next!)

---

### Method 2: Using window.ethereum (For Advanced Users)

You can also add the network programmatically. Open browser console (F12) and run:

```javascript
await window.ethereum.request({
  method: 'wallet_addEthereumChain',
  params: [{
    chainId: '0x539', // 1337 in hex
    chainName: 'Hardhat Local',
    nativeCurrency: {
      name: 'ETH',
      symbol: 'ETH',
      decimals: 18
    },
    rpcUrls: ['http://127.0.0.1:8545'],
    blockExplorerUrls: null
  }]
});
```

---

## Step 3: Import Test Accounts with ETH

Your Hardhat node provides **20 test accounts**, each with **10,000 ETH**. Let's import them!

### Find Account Private Keys

In the terminal where `npx hardhat node` is running, you'll see:

```
Accounts
========

WARNING: These accounts, and their private keys, are publicly known.
Any funds sent to them on Mainnet or any other live network WILL BE LOST.

Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d

Account #2: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC (10000 ETH)
Private Key: 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a

... (18 more accounts)
```

### Import an Account to MetaMask

**For Contract Owner (Account #0):**

1. **Open MetaMask**
2. Click the **account icon** (top right)
3. Select **"Import Account"**
4. Paste the private key:
   ```
   0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
5. Click **"Import"**
6. **Rename the account** to "Hardhat Account #0 (Owner)" for clarity

**You should now see 10,000 ETH!** 🎉

**Visual Guide:**
```
┌─────────────────────────────────────┐
│ Import Account                      │
├─────────────────────────────────────┤
│ Select Type                         │
│ ● Private Key                       │
│ ○ JSON File                         │
│                                     │
│ Paste your private key string here:│
│ ┌─────────────────────────────────┐│
│ │0xac0974bec39a17e36ba4a6b4d23...││
│ └─────────────────────────────────┘│
│                                     │
│             [Import]                │
└─────────────────────────────────────┘
```

### Import More Accounts (Optional)

Repeat the process for other accounts:

- **Account #1** (Manufacturer 1): `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d`
- **Account #2** (Manufacturer 2): `0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a`

**Tip:** Rename each imported account for easy identification:
- "Hardhat #0 (Owner)"
- "Hardhat #1 (Manufacturer A)"
- "Hardhat #2 (Manufacturer B)"

---

## Step 4: Verify Connection

### Check Network
1. MetaMask should show **"Hardhat Local"** network
2. Balance should show **10,000 ETH**
3. Account address should match the Hardhat account

### Test Connection
Open browser console (F12) and run:

```javascript
// Check if connected
console.log(await window.ethereum.request({ method: 'eth_chainId' }));
// Should return: 0x539 (1337 in hex)

// Check accounts
console.log(await window.ethereum.request({ method: 'eth_accounts' }));
// Should show your imported address
```

---

## Step 5: Connect MetaMask to BlockAuth (Optional)

If you want to enhance your frontend to use MetaMask directly:

### Update frontend to detect MetaMask:

Add to `public/app.js`:

```javascript
// Check if MetaMask is installed
async function connectMetaMask() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            // Request account access
            const accounts = await window.ethereum.request({ 
                method: 'eth_requestAccounts' 
            });
            
            console.log('Connected account:', accounts[0]);
            
            // Check if on correct network
            const chainId = await window.ethereum.request({ 
                method: 'eth_chainId' 
            });
            
            if (chainId !== '0x539') { // 1337 in hex
                alert('Please switch to Hardhat Local network in MetaMask!');
                return;
            }
            
            alert('MetaMask connected successfully!');
            return accounts[0];
            
        } catch (error) {
            console.error('Error connecting MetaMask:', error);
            alert('Failed to connect MetaMask');
        }
    } else {
        alert('MetaMask is not installed!');
    }
}

// Add button click handler
document.getElementById('connectMetaMaskBtn')?.addEventListener('click', connectMetaMask);
```

---

## Common Use Cases

### Use Case 1: Contract Owner Operations

**Account to Use:** Account #0 (Owner)

**What You Can Do:**
- Authorize manufacturers on blockchain
- Revoke manufacturer access
- Deploy contract updates

**How:**
Use MetaMask to sign transactions when calling admin functions.

---

### Use Case 2: Manufacturer Operations

**Account to Use:** Account #1, #2, etc. (Manufacturers)

**What You Can Do:**
- Register products on blockchain
- View transaction history
- Pay gas fees (already have 10,000 ETH)

**How:**
After authorization, use these accounts to register products.

---

### Use Case 3: Consumer Verification

**Account to Use:** Any account

**What You Can Do:**
- Verify products (read-only, no gas fee)
- View product details on blockchain

**How:**
Verification is free and doesn't require any account balance.

---

## Quick Reference

### Network Settings
| Setting | Value |
|---------|-------|
| **Network Name** | Hardhat Local |
| **RPC URL** | http://127.0.0.1:8545 |
| **Chain ID** | 1337 |
| **Currency** | ETH |

### Test Accounts (Top 3)

| # | Address | Private Key (First 20 chars) | Role |
|---|---------|------------------------------|------|
| 0 | `0xf39F...2266` | `0xac09...f80` | Owner |
| 1 | `0x7099...79C8` | `0x59c6...90d` | Manufacturer |
| 2 | `0x3C44...93BC` | `0x5de4...65a` | Manufacturer |

---

## Troubleshooting

### Issue: "Cannot connect to network"
**Solution:** 
- Make sure Hardhat node is running: `npx hardhat node`
- Check RPC URL is exactly: `http://127.0.0.1:8545`
- Try `http://localhost:8545` instead

### Issue: "Invalid Chain ID"
**Solution:**
- Chain ID must be exactly **1337** (not in hex)
- If entering hex, use `0x539`

### Issue: "Balance shows 0 ETH"
**Solution:**
- Make sure you're on "Hardhat Local" network
- Verify you imported the private key correctly
- Restart Hardhat node and reimport account

### Issue: "Nonce too high" error
**Solution:**
This happens when you restart Hardhat:
1. Click MetaMask account icon
2. Go to **Settings** > **Advanced**
3. Click **"Clear activity tab data"** or **"Reset Account"**
4. This resets the transaction nonce

### Issue: "Network changed" warning
**Solution:**
- Normal when switching networks
- Just confirm you want to switch to Hardhat Local

---

## Security Warnings

⚠️ **NEVER use these accounts on real networks!**

The Hardhat test accounts and private keys are **publicly known**. Anyone can access them:

- ✅ **Safe:** Using on local Hardhat network
- ✅ **Safe:** Development and testing
- ❌ **DANGEROUS:** Using on Ethereum Mainnet
- ❌ **DANGEROUS:** Using on any testnet with real value
- ❌ **DANGEROUS:** Storing any real funds

**For production:**
- Create new wallets with MetaMask
- NEVER share private keys
- Use hardware wallets for large amounts

---

## Advanced: Switching Networks

You can easily switch between networks in MetaMask:

**For Development:**
- Use "Hardhat Local" for your app

**For Testing on Testnets:**
1. Get testnet ETH from faucets
2. Deploy contract to testnet
3. Switch MetaMask to Sepolia/Goerli
4. Update app to use testnet contract address

**For Production:**
- Use Ethereum Mainnet or Polygon
- Requires real ETH for gas
- High security needed

---

## Next Steps

After setting up MetaMask:

1. ✅ **Test Authorization**
   - Use Account #0 to authorize manufacturers
   - Use Account #1 as a test manufacturer

2. ✅ **Register Test Products**
   - Switch to manufacturer account
   - Register products and pay gas fees
   - View transactions in MetaMask

3. ✅ **Verify Products**
   - Any account can verify
   - No gas fees for read operations

4. ✅ **Monitor Transactions**
   - MetaMask shows all transaction history
   - See gas costs and confirmations

---

## Resources

- **MetaMask Documentation:** https://docs.metamask.io/
- **Hardhat Network:** https://hardhat.org/hardhat-network/
- **Ethereum JSON-RPC:** https://ethereum.org/en/developers/docs/apis/json-rpc/

---

Your MetaMask is now connected to your local blockchain! 🎉

You can now interact with your BlockAuth smart contract directly through your browser!
