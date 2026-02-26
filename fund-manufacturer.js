// Fund Manufacturer Account Script
// This transfers ETH from Hardhat Account #1 to a manufacturer address

const { ethers } = require('ethers');

async function fundManufacturer(manufacturerAddress) {
    try {
        // Connect to local Hardhat network
        const provider = new ethers.providers.JsonRpcProvider('http://127.0.0.1:8545');

        // Use Hardhat Account #1 as the funder (has 10,000 ETH)
        // Private key for Account #1
        const funderPrivateKey = '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d';
        const funderWallet = new ethers.Wallet(funderPrivateKey, provider);

        console.log(`Funder Address: ${funderWallet.address}`);
        console.log(`Manufacturer Address: ${manufacturerAddress}`);

        // Check balances before
        const balanceBefore = await provider.getBalance(manufacturerAddress);
        console.log(`\nManufacturer balance BEFORE: ${ethers.utils.formatEther(balanceBefore)} ETH`);

        // Send 10 ETH to manufacturer (more than enough for many transactions)
        console.log('\nSending 10 ETH...');
        const tx = await funderWallet.sendTransaction({
            to: manufacturerAddress,
            value: ethers.utils.parseEther('10.0')
        });

        console.log(`Transaction hash: ${tx.hash}`);
        console.log('Waiting for confirmation...');

        await tx.wait();

        // Check balance after
        const balanceAfter = await provider.getBalance(manufacturerAddress);
        console.log(`\n✅ Transfer successful!`);
        console.log(`Manufacturer balance AFTER: ${ethers.utils.formatEther(balanceAfter)} ETH`);

        return true;

    } catch (error) {
        console.error('❌ Error funding manufacturer:', error.message);
        return false;
    }
}

// Get manufacturer address from command line or use default
const manufacturerAddress = process.argv[2] || '0x23ECc33c418939EAa50dDc311e78cE26EF107601';

console.log('='.repeat(60));
console.log('💰 Funding Manufacturer Account');
console.log('='.repeat(60));

fundManufacturer(manufacturerAddress).then(() => {
    console.log('\n' + '='.repeat(60));
    console.log('Done!');
    console.log('='.repeat(60));
});
