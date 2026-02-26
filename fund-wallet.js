const { ethers } = require('ethers');

async function fundWallet() {
    try {
        // Connect to local Hardhat node
        const provider = new ethers.providers.JsonRpcProvider('http://127.0.0.1:8545');

        // Use Account #0 (contract owner) private key - has 10000 ETH
        const ownerPrivateKey = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
        const ownerWallet = new ethers.Wallet(ownerPrivateKey, provider);

        // Manufacturer wallet address to fund
        const manufacturerAddress = '0xc26688b9fc69d2B518753644B2615D06D0d0F4a2';

        console.log('Funding manufacturer wallet...');
        console.log('From:', ownerWallet.address);
        console.log('To:', manufacturerAddress);
        console.log('Amount: 10 ETH');

        // Send 10 ETH
        const tx = await ownerWallet.sendTransaction({
            to: manufacturerAddress,
            value: ethers.utils.parseEther('10')
        });

        console.log('\n✅ Transaction sent!');
        console.log('Transaction hash:', tx.hash);
        console.log('\nWaiting for confirmation...');

        await tx.wait();

        // Check balance
        const balance = await provider.getBalance(manufacturerAddress);
        console.log('\n✅ Transaction confirmed!');
        console.log('New balance:', ethers.utils.formatEther(balance), 'ETH');

    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

fundWallet();
