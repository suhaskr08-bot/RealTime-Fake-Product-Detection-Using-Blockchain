const { DatabaseSync } = require('node:sqlite');
const path = require('path');

class Database {
    constructor() {
        this.db = null;
    }

    /**
     * Initialize database connection and create tables
     */
    async initialize() {
        const dbPath = path.join(__dirname, 'products.db');
        this.db = new DatabaseSync(dbPath);
        this.db.exec('PRAGMA foreign_keys = ON');
        console.log('✅ Connected to SQLite database');
        this.createTables();
    }

    /**
     * Create database tables
     */
    createTables() {
        this.db.exec(`
          CREATE TABLE IF NOT EXISTS manufacturers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            blockchain_address TEXT UNIQUE NOT NULL,
            private_key TEXT NOT NULL,
            is_authorized INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        this.db.exec(`
          CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            manufacturer_id INTEGER NOT NULL,
            image_url TEXT,
            batch_number TEXT,
            transaction_hash TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (manufacturer_id) REFERENCES manufacturers(id)
          )
        `);

        this.db.exec(`
          CREATE TABLE IF NOT EXISTS verification_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id TEXT NOT NULL,
            verified_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            ip_address TEXT,
            user_agent TEXT,
            result TEXT NOT NULL
          )
        `);

        console.log('✅ Database tables created successfully');
    }

    /**
     * Add a manufacturer to the database
     */
    async addManufacturer(name, email, passwordHash, blockchainAddress, privateKey) {
        const result = this.db.prepare(
            `INSERT INTO manufacturers (name, email, password_hash, blockchain_address, private_key)
             VALUES (?, ?, ?, ?, ?)`
        ).run(name, email, passwordHash, blockchainAddress, privateKey);

        return { id: Number(result.lastInsertRowid) };
    }

    /**
     * Get manufacturer by email
     */
    async getManufacturerByEmail(email) {
        return this.db.prepare(`SELECT * FROM manufacturers WHERE email = ?`).get(email);
    }

    /**
     * Get manufacturer by ID
     */
    async getManufacturerById(id) {
        return this.db.prepare(`SELECT * FROM manufacturers WHERE id = ?`).get(id);
    }

    /**
     * Update manufacturer authorization status
     */
    async updateManufacturerAuthorization(id, isAuthorized) {
        const result = this.db.prepare(
            `UPDATE manufacturers SET is_authorized = ? WHERE id = ?`
        ).run(isAuthorized ? 1 : 0, id);

        return { changes: result.changes };
    }

    /**
     * Add a product to the database
     */
    async addProduct(productId, name, description, manufacturerId, imageUrl, batchNumber, transactionHash) {
        const result = this.db.prepare(
            `INSERT INTO products (product_id, name, description, manufacturer_id, image_url, batch_number, transaction_hash)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(productId, name, description, manufacturerId, imageUrl, batchNumber, transactionHash);

        return { id: Number(result.lastInsertRowid) };
    }

    /**
     * Get product by product ID
     */
    async getProductByProductId(productId) {
        return this.db.prepare(`
            SELECT p.*, m.name as manufacturer_name, m.blockchain_address
            FROM products p
            JOIN manufacturers m ON p.manufacturer_id = m.id
            WHERE p.product_id = ?
        `).get(productId);
    }

    /**
     * Get all products by manufacturer ID
     */
    async getProductsByManufacturer(manufacturerId) {
        return this.db.prepare(
            `SELECT * FROM products WHERE manufacturer_id = ? ORDER BY created_at DESC`
        ).all(manufacturerId);
    }

    /**
     * Log a verification attempt
     */
    async logVerification(productId, ipAddress, userAgent, result) {
        const insert = this.db.prepare(
            `INSERT INTO verification_logs (product_id, ip_address, user_agent, result)
             VALUES (?, ?, ?, ?)`
        ).run(productId, ipAddress, userAgent, result);

        return { id: Number(insert.lastInsertRowid) };
    }

    /**
     * Close database connection
     */
    close() {
        if (this.db) {
            this.db.close();
            this.db = null;
            console.log('Database connection closed');
        }
    }
}

module.exports = new Database();
