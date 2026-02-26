const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
    constructor() {
        this.db = null;
    }

    /**
     * Initialize database connection and create tables
     */
    async initialize() {
        return new Promise((resolve, reject) => {
            const dbPath = path.join(__dirname, 'products.db');
            this.db = new sqlite3.Database(dbPath, (err) => {
                if (err) {
                    console.error('Error opening database:', err);
                    reject(err);
                    return;
                }
                console.log('✅ Connected to SQLite database');
                this.createTables()
                    .then(resolve)
                    .catch(reject);
            });
        });
    }

    /**
     * Create database tables
     */
    async createTables() {
        return new Promise((resolve, reject) => {
            this.db.serialize(() => {
                // Manufacturers table
                this.db.run(`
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
        `, (err) => {
                    if (err) {
                        console.error('Error creating manufacturers table:', err);
                        reject(err);
                        return;
                    }
                });

                // Products table (for off-chain metadata)
                this.db.run(`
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
        `, (err) => {
                    if (err) {
                        console.error('Error creating products table:', err);
                        reject(err);
                        return;
                    }
                });

                // Verification logs table
                this.db.run(`
          CREATE TABLE IF NOT EXISTS verification_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id TEXT NOT NULL,
            verified_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            ip_address TEXT,
            user_agent TEXT,
            result TEXT NOT NULL
          )
        `, (err) => {
                    if (err) {
                        console.error('Error creating verification_logs table:', err);
                        reject(err);
                        return;
                    }
                    console.log('✅ Database tables created successfully');
                    resolve();
                });
            });
        });
    }

    /**
     * Add a manufacturer to the database
     */
    async addManufacturer(name, email, passwordHash, blockchainAddress, privateKey) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO manufacturers (name, email, password_hash, blockchain_address, private_key) 
                   VALUES (?, ?, ?, ?, ?)`;

            this.db.run(sql, [name, email, passwordHash, blockchainAddress, privateKey], function (err) {
                if (err) {
                    reject(err);
                    return;
                }
                resolve({ id: this.lastID });
            });
        });
    }

    /**
     * Get manufacturer by email
     */
    async getManufacturerByEmail(email) {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM manufacturers WHERE email = ?`;

            this.db.get(sql, [email], (err, row) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(row);
            });
        });
    }

    /**
     * Get manufacturer by ID
     */
    async getManufacturerById(id) {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM manufacturers WHERE id = ?`;

            this.db.get(sql, [id], (err, row) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(row);
            });
        });
    }

    /**
     * Update manufacturer authorization status
     */
    async updateManufacturerAuthorization(id, isAuthorized) {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE manufacturers SET is_authorized = ? WHERE id = ?`;

            this.db.run(sql, [isAuthorized ? 1 : 0, id], function (err) {
                if (err) {
                    reject(err);
                    return;
                }
                resolve({ changes: this.changes });
            });
        });
    }

    /**
     * Add a product to the database
     */
    async addProduct(productId, name, description, manufacturerId, imageUrl, batchNumber, transactionHash) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO products (product_id, name, description, manufacturer_id, image_url, batch_number, transaction_hash) 
                   VALUES (?, ?, ?, ?, ?, ?, ?)`;

            this.db.run(sql, [productId, name, description, manufacturerId, imageUrl, batchNumber, transactionHash], function (err) {
                if (err) {
                    reject(err);
                    return;
                }
                resolve({ id: this.lastID });
            });
        });
    }

    /**
     * Get product by product ID
     */
    async getProductByProductId(productId) {
        return new Promise((resolve, reject) => {
            const sql = `
        SELECT p.*, m.name as manufacturer_name, m.blockchain_address 
        FROM products p
        JOIN manufacturers m ON p.manufacturer_id = m.id
        WHERE p.product_id = ?
      `;

            this.db.get(sql, [productId], (err, row) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(row);
            });
        });
    }

    /**
     * Get all products by manufacturer ID
     */
    async getProductsByManufacturer(manufacturerId) {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM products WHERE manufacturer_id = ? ORDER BY created_at DESC`;

            this.db.all(sql, [manufacturerId], (err, rows) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve(rows);
            });
        });
    }

    /**
     * Log a verification attempt
     */
    async logVerification(productId, ipAddress, userAgent, result) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO verification_logs (product_id, ip_address, user_agent, result) 
                   VALUES (?, ?, ?, ?)`;

            this.db.run(sql, [productId, ipAddress, userAgent, result], function (err) {
                if (err) {
                    reject(err);
                    return;
                }
                resolve({ id: this.lastID });
            });
        });
    }

    /**
     * Close database connection
     */
    close() {
        if (this.db) {
            this.db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err);
                } else {
                    console.log('Database connection closed');
                }
            });
        }
    }
}

module.exports = new Database();
