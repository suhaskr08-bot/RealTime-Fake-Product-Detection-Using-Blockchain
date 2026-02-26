# 🔐 Manufacturer Authorization Guide

## Overview

To register products on the blockchain, manufacturers must be **authorized by the contract owner**. This is a security feature that prevents unauthorized product registration.

## Authorization Process

### Step 1: Manufacturer Registers

1. Manufacturer visits: http://localhost:3000/manufacturer-dashboard.html
2. Fills out registration form:
   - Company Name
   - Email
   - Password
3. System generates a **blockchain address** for them
4. Manufacturer receives their blockchain address (e.g., `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`)

### Step 2: Get Owner Private Key

The contract owner is the **first account** from your Hardhat node.

**Find it in the Hardhat Node terminal:**

Look for output like this:
```
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

**Copy both:**
- Owner Address: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
- Owner Private Key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

### Step 3: Authorize Manufacturer

You have **3 options** to authorize:

---

## Option 1: Using curl (Command Line)

Open a new terminal and run:

```bash
curl -X POST http://localhost:3000/api/admin/authorize-manufacturer ^
  -H "Content-Type: application/json" ^
  -d "{\"manufacturerAddress\":\"MANUFACTURER_ADDRESS_HERE\",\"manufacturerName\":\"Company Name\",\"ownerPrivateKey\":\"OWNER_PRIVATE_KEY_HERE\"}"
```

**Replace:**
- `MANUFACTURER_ADDRESS_HERE` - The manufacturer's blockchain address from Step 1
- `OWNER_PRIVATE_KEY_HERE` - The private key from Step 2

**Example:**
```bash
curl -X POST http://localhost:3000/api/admin/authorize-manufacturer ^
  -H "Content-Type: application/json" ^
  -d "{\"manufacturerAddress\":\"0x70997970C51812dc3A010C7d01b50e0d17dc79C8\",\"manufacturerName\":\"Acme Electronics\",\"ownerPrivateKey\":\"0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80\"}"
```

**Success Response:**
```json
{
  "success": true,
  "message": "Manufacturer authorized on blockchain",
  "transactionHash": "0x..."
}
```

---

## Option 2: Using PowerShell

```powershell
$body = @{
    manufacturerAddress = "MANUFACTURER_ADDRESS_HERE"
    manufacturerName = "Company Name"
    ownerPrivateKey = "OWNER_PRIVATE_KEY_HERE"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/admin/authorize-manufacturer" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body
```

---

## Option 3: Using Postman or Browser Extension

**URL:** `POST http://localhost:3000/api/admin/authorize-manufacturer`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "manufacturerAddress": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  "manufacturerName": "Acme Electronics",
  "ownerPrivateKey": "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
}
```

---

## Step 4: Verify Authorization

1. Manufacturer logs in again at: http://localhost:3000/manufacturer-dashboard.html
2. Status should now show: **✅ Authorized**
3. Manufacturer can now register products!

---

## Quick Reference

### Find Hardhat Account #0 Info

In the terminal where `npx hardhat node` is running, scroll to the top. You'll see:

```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========

WARNING: These accounts, and their private keys, are publicly known.
Any funds sent to them on Mainnet or any other live network WILL BE LOST.

Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

### Find Manufacturer's Blockchain Address

When a manufacturer registers, the response includes:
```json
{
  "blockchainAddress": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
}
```

Or they can find it in their dashboard after logging in.

---

## Common Issues

### Issue: "Only contract owner can perform this action"
**Solution:** Make sure you're using the correct owner private key (Account #0 from Hardhat)

### Issue: "Manufacturer not authorized"
**Solution:** The authorization transaction may have failed. Check the response for errors.

### Issue: "Invalid manufacturer address"
**Solution:** Ensure the manufacturer address is correct and starts with `0x`

### Issue: Network error
**Solution:** Make sure both the Hardhat node and backend server are running

---

## Security Note

⚠️ **IMPORTANT:** 
- The owner private key has full control over the contract
- Never share the private key on a production/mainnet deployment
- For local development, the Hardhat accounts are public and safe to use
- In production, use a secure key management system

---

## After Authorization

Once authorized, manufacturers can:
1. ✅ Register unlimited products
2. ✅ Generate QR codes
3. ✅ View all their products
4. ✅ Download QR codes

Products will be permanently stored on the blockchain! 🎉
