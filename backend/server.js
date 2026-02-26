require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const path = require('path');

const blockchain = require('./blockchain');
const database = require('./database');
const { generateToken, authenticateToken } = require('./auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Initialize blockchain and database
async function initialize() {
    try {
        await database.initialize();
        await blockchain.initialize();
        console.log('✅ Server initialization complete');
    } catch (error) {
        console.error('❌ Initialization error:', error);
        process.exit(1);
    }
}

// ==================== MANUFACTURER ROUTES ====================

/**
 * Register a new manufacturer
 */
app.post('/api/manufacturer/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required' });
        }

        // Check if email already exists
        const existing = await database.getManufacturerByEmail(email);
        if (existing) {
            return res.status(409).json({ error: 'Email already registered' });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create blockchain wallet for manufacturer
        const wallet = blockchain.createWallet();

        // Add to database
        const result = await database.addManufacturer(
            name,
            email,
            passwordHash,
            wallet.address,
            wallet.privateKey
        );

        res.status(201).json({
            success: true,
            message: 'Manufacturer registered successfully. Awaiting blockchain authorization.',
            manufacturerId: result.id,
            blockchainAddress: wallet.address
        });
    } catch (error) {
        console.error('Error registering manufacturer:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * Manufacturer login
 */
app.post('/api/manufacturer/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Get manufacturer from database
        const manufacturer = await database.getManufacturerByEmail(email);
        if (!manufacturer) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Verify password
        const isValid = await bcrypt.compare(password, manufacturer.password_hash);
        if (!isValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check if authorized on blockchain
        const authCheck = await blockchain.isManufacturerAuthorized(manufacturer.blockchain_address);

        // Generate JWT token
        const token = generateToken({
            id: manufacturer.id,
            email: manufacturer.email,
            name: manufacturer.name,
            blockchainAddress: manufacturer.blockchain_address
        });

        res.json({
            success: true,
            token,
            manufacturer: {
                id: manufacturer.id,
                name: manufacturer.name,
                email: manufacturer.email,
                blockchainAddress: manufacturer.blockchain_address,
                isAuthorized: authCheck.isAuthorized
            }
        });
    } catch (error) {
        console.error('Error logging in:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * Get manufacturer profile
 */
app.get('/api/manufacturer/profile', authenticateToken, async (req, res) => {
    try {
        const manufacturer = await database.getManufacturerById(req.user.id);
        if (!manufacturer) {
            return res.status(404).json({ error: 'Manufacturer not found' });
        }

        const authCheck = await blockchain.isManufacturerAuthorized(manufacturer.blockchain_address);

        res.json({
            success: true,
            manufacturer: {
                id: manufacturer.id,
                name: manufacturer.name,
                email: manufacturer.email,
                blockchainAddress: manufacturer.blockchain_address,
                isAuthorized: authCheck.isAuthorized,
                createdAt: manufacturer.created_at
            }
        });
    } catch (error) {
        console.error('Error getting profile:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * Authorize manufacturer on blockchain (admin only - requires owner private key)
 */
app.post('/api/admin/authorize-manufacturer', async (req, res) => {
    try {
        const { manufacturerAddress, manufacturerName, ownerPrivateKey } = req.body;

        if (!manufacturerAddress || !manufacturerName || !ownerPrivateKey) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const result = await blockchain.registerManufacturer(
            ownerPrivateKey,
            manufacturerAddress,
            manufacturerName
        );

        if (result.success) {
            res.json({
                success: true,
                message: 'Manufacturer authorized on blockchain',
                transactionHash: result.transactionHash
            });
        } else {
            res.status(500).json({ error: result.error });
        }
    } catch (error) {
        console.error('Error authorizing manufacturer:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// ==================== PRODUCT ROUTES ====================

/**
 * Register a new product
 */
app.post('/api/products/register', authenticateToken, async (req, res) => {
    try {
        const { productId, name, description, batchNumber, imageUrl } = req.body;

        if (!productId || !name) {
            return res.status(400).json({ error: 'Product ID and name are required' });
        }

        // Get manufacturer from database
        const manufacturer = await database.getManufacturerById(req.user.id);
        if (!manufacturer) {
            return res.status(404).json({ error: 'Manufacturer not found' });
        }

        // Check if already exists in blockchain
        const existing = await blockchain.verifyProduct(productId);
        if (existing.authentic) {
            return res.status(409).json({ error: 'Product ID already registered on blockchain' });
        }

        // Register on blockchain
        const blockchainResult = await blockchain.registerProduct(
            manufacturer.private_key,
            productId,
            name,
            description || ''
        );

        if (!blockchainResult.success) {
            return res.status(500).json({ error: blockchainResult.error });
        }

        // Save to database
        await database.addProduct(
            productId,
            name,
            description,
            manufacturer.id,
            imageUrl,
            batchNumber,
            blockchainResult.transactionHash
        );

        res.status(201).json({
            success: true,
            message: 'Product registered successfully on blockchain',
            product: {
                productId,
                name,
                description,
                transactionHash: blockchainResult.transactionHash,
                blockNumber: blockchainResult.blockNumber
            }
        });
    } catch (error) {
        console.error('Error registering product:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * Get products by manufacturer
 */
app.get('/api/products/my-products', authenticateToken, async (req, res) => {
    try {
        const products = await database.getProductsByManufacturer(req.user.id);
        res.json({
            success: true,
            products
        });
    } catch (error) {
        console.error('Error getting products:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * Verify a product (public endpoint)
 */
app.get('/api/products/verify/:productId', async (req, res) => {
    try {
        const { productId } = req.params;

        // Verify on blockchain
        const blockchainResult = await blockchain.verifyProduct(productId);

        // Get additional metadata from database
        let metadata = null;
        try {
            metadata = await database.getProductByProductId(productId);
        } catch (err) {
            // Product might not be in database but still on blockchain
            console.log('Product not in local database');
        }

        // Log verification
        await database.logVerification(
            productId,
            req.ip,
            req.get('user-agent'),
            blockchainResult.authentic ? 'authentic' : 'not_found'
        );

        if (blockchainResult.authentic) {
            res.json({
                success: true,
                authentic: true,
                product: {
                    ...blockchainResult.product,
                    imageUrl: metadata?.image_url,
                    batchNumber: metadata?.batch_number
                }
            });
        } else {
            res.json({
                success: true,
                authentic: false,
                message: 'Product not found on blockchain. This may be a counterfeit product.'
            });
        }
    } catch (error) {
        console.error('Error verifying product:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// ==================== UTILITY ROUTES ====================

/**
 * Health check
 */
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        blockchain: blockchain.contract ? 'connected' : 'disconnected'
    });
});

// Start server
initialize().then(() => {
    app.listen(PORT, () => {
        console.log(`\n🚀 Server running on http://localhost:${PORT}`);
        console.log(`📡 API available at http://localhost:${PORT}/api`);
        console.log(`🌐 Frontend available at http://localhost:${PORT}\n`);
    });
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down gracefully...');
    database.close();
    process.exit(0);
});
