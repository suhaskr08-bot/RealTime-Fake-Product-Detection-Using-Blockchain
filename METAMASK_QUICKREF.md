# 🦊 MetaMask Quick Setup - TL;DR

## 1️⃣ Add Network

Open MetaMask → Networks → Add Network → Fill in:

```
Network Name:    Hardhat Local
RPC URL:         http://127.0.0.1:8545
Chain ID:        1337
Currency:        ETH
```

---

## 2️⃣ Import Account #0 (Owner)

MetaMask → Import Account → Paste:

```
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

✅ You'll get **10,000 ETH**

---

## 3️⃣ All Test Account Private Keys

**Copy from Hardhat node terminal or use these:**

```
Account #0 (Owner):
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1 (Manufacturer):
0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d

Account #2 (Manufacturer):
0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a

Account #3:
0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6

Account #4:
0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a
```

⚠️ **Only for local testing! Never use on mainnet!**

---

## 4️⃣ Verify Setup

Check MetaMask shows:
- ✅ Network: "Hardhat Local"
- ✅ Balance: "10000 ETH"
- ✅ Address: `0xf39F...2266` (Account #0)

---

## 🔧 Troubleshooting

**"Nonce too high" error?**
→ MetaMask Settings → Advanced → Reset Account

**Can't connect?**
→ Make sure `npx hardhat node` is running

**0 ETH balance?**
→ Check you're on "Hardhat Local" network

---

## 🎯 Next: Authorize Manufacturers

Use Account #0 to authorize manufacturers via API:

```bash
curl -X POST http://localhost:3000/api/admin/authorize-manufacturer ^
  -H "Content-Type: application/json" ^
  -d "{\"manufacturerAddress\":\"MANUFACTURER_ADDRESS\",\"manufacturerName\":\"Company Name\",\"ownerPrivateKey\":\"0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80\"}"
```

---

📚 **Full Guide:** METAMASK_SETUP.md
