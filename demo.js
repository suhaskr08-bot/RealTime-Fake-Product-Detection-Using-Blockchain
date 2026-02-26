// Demo script to test the blockchain product authentication system
// Run this after deploying the contract and starting the server

const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

// Demo data
const demoManufacturer = {
    name: 'Acme Electronics',
    email: 'demo@acmelectronics.com',
    password: 'demo123'
};

const demoProducts = [
    {
        productId: 'PROD-2026-001',
        name: 'Smartphone Pro Max',
        description: 'Latest flagship smartphone with AI features',
        batchNumber: 'BATCH-Q1-2026',
        imageUrl: 'https://example.com/smartphone.jpg'
    },
    {
        productId: 'PROD-2026-002',
        name: 'Wireless Headphones Ultra',
        description: 'Premium noise-canceling wireless headphones',
        batchNumber: 'BATCH-Q1-2026',
        imageUrl: 'https://example.com/headphones.jpg'
    },
    {
        productId: 'PROD-2026-003',
        name: 'Smart Watch Series 5',
        description: 'Advanced fitness and health tracking smartwatch',
        batchNumber: 'BATCH-Q2-2026',
        imageUrl: 'https://example.com/smartwatch.jpg'
    }
];

async function runDemo() {
    console.log('🚀 BlockAuth Demo Script\n');

    try {
        // Step 1: Register manufacturer
        console.log('Step 1: Registering manufacturer...');
        const registerResponse = await axios.post(`${API_URL}/manufacturer/register`, demoManufacturer);
        console.log('✅ Manufacturer registered!');
        console.log(`   Blockchain Address: ${registerResponse.data.blockchainAddress}\n`);

        const manufacturerAddress = registerResponse.data.blockchainAddress;

        // Step 2: Login
        console.log('Step 2: Logging in...');
        const loginResponse = await axios.post(`${API_URL}/manufacturer/login`, {
            email: demoManufacturer.email,
            password: demoManufacturer.password
        });
        console.log('✅ Login successful!\n');

        const token = loginResponse.data.token;
        const isAuthorized = loginResponse.data.manufacturer.isAuthorized;

        if (!isAuthorized) {
            console.log('⚠️  Manufacturer not yet authorized on blockchain');
            console.log('   To authorize, run this command with the owner private key:');
            console.log(`   
   curl -X POST ${API_URL}/admin/authorize-manufacturer -H "Content-Type: application/json" -d "{\\"manufacturerAddress\\":\\"${manufacturerAddress}\\",\\"manufacturerName\\":\\"${demoManufacturer.name}\\",\\"ownerPrivateKey\\":\\"YOUR_OWNER_PRIVATE_KEY\\"}"
   `);
            console.log('   Owner private key can be found in the Hardhat node output (Account #0)');
            console.log('   After authorization, run this script again to register products.\n');
            return;
        }

        // Step 3: Register products
        console.log('Step 3: Registering products on blockchain...\n');

        for (const product of demoProducts) {
            try {
                const productResponse = await axios.post(
                    `${API_URL}/products/register`,
                    product,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                console.log(`✅ Product registered: ${product.name}`);
                console.log(`   ID: ${product.productId}`);
                console.log(`   Tx Hash: ${productResponse.data.product.transactionHash}\n`);
            } catch (error) {
                console.log(`❌ Failed to register ${product.name}: ${error.response?.data?.error || error.message}\n`);
            }
        }

        // Step 4: Verify a product
        console.log('Step 4: Verifying a product...');
        const verifyResponse = await axios.get(`${API_URL}/products/verify/${demoProducts[0].productId}`);

        if (verifyResponse.data.authentic) {
            console.log('✅ Product verified as AUTHENTIC!');
            console.log(`   Product: ${verifyResponse.data.product.name}`);
            console.log(`   Manufacturer: ${verifyResponse.data.product.manufacturerName}`);
            console.log(`   Registered: ${new Date(verifyResponse.data.product.registeredDate).toLocaleString()}\n`);
        } else {
            console.log('⚠️  Product not found on blockchain\n');
        }

        // Step 5: Try to verify a fake product
        console.log('Step 5: Testing with a fake product ID...');
        const fakeVerifyResponse = await axios.get(`${API_URL}/products/verify/FAKE-999`);

        if (!fakeVerifyResponse.data.authentic) {
            console.log('✅ Correctly identified as NOT AUTHENTIC (as expected)\n');
        }

        console.log('====================================');
        console.log('Demo completed successfully! 🎉');
        console.log('====================================');
        console.log('\nNext steps:');
        console.log('1. Open http://localhost:3000 in your browser');
        console.log('2. Try the manufacturer dashboard');
        console.log('3. Test the product verification page');
        console.log('4. Scan QR codes with your mobile device\n');

    } catch (error) {
        console.error('❌ Error:', error.response?.data?.error || error.message);

        if (error.code === 'ECONNREFUSED') {
            console.log('\n⚠️  Make sure the server is running: npm start');
        }
    }
}

// Check if axios is available
try {
    require.resolve('axios');
    runDemo();
} catch (e) {
    console.log('Installing axios for demo...');
    require('child_process').execSync('npm install axios', { stdio: 'inherit' });
    console.log('\nRunning demo...\n');
    runDemo();
}
