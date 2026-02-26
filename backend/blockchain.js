const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

class BlockchainService {
    constructor() {
        this.provider = null;
        this.contract = null;
        this.signer = null;
    }

    /**
     * Initialize connection to blockchain
     */
    async initialize() {
        try {
            // Connect to blockchain network
            const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || 'http://127.0.0.1:8545';
            this.provider = new ethers.providers.JsonRpcProvider(rpcUrl);

            // Load contract address
            const contractAddressPath = path.join(__dirname, 'contract-address.json');
            if (!fs.existsSync(contractAddressPath)) {
                throw new Error('Contract address not found. Please deploy the contract first.');
            }
            const contractData = JSON.parse(fs.readFileSync(contractAddressPath, 'utf8'));

            // Load contract ABI
            const contractABIPath = path.join(__dirname, 'ProductAuthentication.json');
            if (!fs.existsSync(contractABIPath)) {
                throw new Error('Contract ABI not found. Please deploy the contract first.');
            }
            const contractABI = JSON.parse(fs.readFileSync(contractABIPath, 'utf8'));

            // Create contract instance
            this.contract = new ethers.Contract(
                contractData.address,
                contractABI.abi,
                this.provider
            );

            console.log('✅ Connected to blockchain at:', rpcUrl);
            console.log('✅ Contract address:', contractData.address);

            return true;
        } catch (error) {
            console.error('❌ Failed to initialize blockchain connection:', error.message);
            throw error;
        }
    }

    /**
     * Get signer for transactions
     */
    getSigner(privateKey) {
        return new ethers.Wallet(privateKey, this.provider);
    }

    /**
     * Register a manufacturer on the blockchain (only owner can do this)
     */
    async registerManufacturer(ownerPrivateKey, manufacturerAddress, manufacturerName) {
        try {
            const signer = this.getSigner(ownerPrivateKey);
            const contractWithSigner = this.contract.connect(signer);

            const tx = await contractWithSigner.registerManufacturer(manufacturerAddress, manufacturerName);
            const receipt = await tx.wait();

            return {
                success: true,
                transactionHash: receipt.transactionHash,
                blockNumber: receipt.blockNumber
            };
        } catch (error) {
            console.error('Error registering manufacturer:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Register a product on the blockchain
     */
    async registerProduct(manufacturerPrivateKey, productId, name, description) {
        try {
            const signer = this.getSigner(manufacturerPrivateKey);
            const contractWithSigner = this.contract.connect(signer);

            const tx = await contractWithSigner.registerProduct(productId, name, description);
            const receipt = await tx.wait();

            // Get the product details from the event
            const event = receipt.events?.find(e => e.event === 'ProductRegistered');

            return {
                success: true,
                transactionHash: receipt.transactionHash,
                blockNumber: receipt.blockNumber,
                productId: productId,
                timestamp: event?.args?.timestamp?.toString()
            };
        } catch (error) {
            console.error('Error registering product:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Verify a product (read-only, no gas required)
     */
    async verifyProduct(productId) {
        try {
            const result = await this.contract.getProduct(productId);

            if (result.exists) {
                return {
                    success: true,
                    authentic: true,
                    product: {
                        productId: result.productId,
                        name: result.name,
                        description: result.description,
                        manufacturer: result.manufacturer,
                        manufacturerName: result.manufacturerName,
                        timestamp: result.timestamp.toString(),
                        registeredDate: new Date(result.timestamp.toNumber() * 1000).toISOString()
                    }
                };
            } else {
                return {
                    success: true,
                    authentic: false,
                    message: 'Product not found on blockchain'
                };
            }
        } catch (error) {
            console.error('Error verifying product:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Check if manufacturer is authorized
     */
    async isManufacturerAuthorized(manufacturerAddress) {
        try {
            const isAuthorized = await this.contract.isManufacturerAuthorized(manufacturerAddress);
            return {
                success: true,
                isAuthorized
            };
        } catch (error) {
            console.error('Error checking manufacturer authorization:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Get manufacturer details
     */
    async getManufacturer(manufacturerAddress) {
        try {
            const result = await this.contract.getManufacturer(manufacturerAddress);

            return {
                success: true,
                manufacturer: {
                    address: result.manufacturerAddress,
                    name: result.name,
                    isAuthorized: result.isAuthorized,
                    registrationTime: result.registrationTime.toString()
                }
            };
        } catch (error) {
            console.error('Error getting manufacturer:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Create a new wallet (for manufacturer registration)
     */
    createWallet() {
        const wallet = ethers.Wallet.createRandom();
        return {
            address: wallet.address,
            privateKey: wallet.privateKey
        };
    }
}

module.exports = new BlockchainService();
