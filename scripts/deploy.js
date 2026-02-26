const hre = require("hardhat");

async function main() {
    console.log("Deploying ProductAuthentication contract...");

    // Get the contract factory
    const ProductAuthentication = await hre.ethers.getContractFactory("ProductAuthentication");

    // Deploy the contract
    const productAuth = await ProductAuthentication.deploy();
    await productAuth.deployed();

    console.log("✅ ProductAuthentication contract deployed to:", productAuth.address);

    // Get the deployer (owner) account
    const [owner] = await hre.ethers.getSigners();
    console.log("📝 Contract owner:", owner.address);

    // Save the contract address and ABI for the backend
    const fs = require('fs');
    const contractData = {
        address: productAuth.address,
        network: hre.network.name,
        owner: owner.address,
        deployedAt: new Date().toISOString()
    };

    // Create backend directory if it doesn't exist
    if (!fs.existsSync('./backend')) {
        fs.mkdirSync('./backend');
    }

    // Save contract address
    fs.writeFileSync(
        './backend/contract-address.json',
        JSON.stringify(contractData, null, 2)
    );

    // Copy ABI
    const artifact = await hre.artifacts.readArtifact("ProductAuthentication");
    fs.writeFileSync(
        './backend/ProductAuthentication.json',
        JSON.stringify(artifact, null, 2)
    );

    console.log("✅ Contract data saved to backend/");
    console.log("\n📋 Next steps:");
    console.log("1. Update your .env file with the contract address");
    console.log("2. Start the backend server: npm start");
    console.log("3. Register manufacturers using the owner account");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
