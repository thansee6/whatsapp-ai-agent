const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db.sqlite');
const db = new sqlite3.Database(dbPath);

// Initialize DB schema
function initDB() {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // Products table
            db.run(`CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                category TEXT,
                price REAL,
                description TEXT,
                in_stock BOOLEAN
            )`);

            // Orders table
            db.run(`CREATE TABLE IF NOT EXISTS orders (
                order_id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_phone TEXT NOT NULL,
                product_id TEXT NOT NULL,
                status TEXT DEFAULT 'pending',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(product_id) REFERENCES products(id)
            )`);

            // Seed products if table is empty
            db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
                if (err) return reject(err);
                if (row.count === 0) {
                    console.log("Seeding database from catalog.json...");
                    try {
                        const catalogData = fs.readFileSync(path.join(__dirname, 'catalog.json'), 'utf8');
                        const products = JSON.parse(catalogData);
                        
                        const stmt = db.prepare("INSERT INTO products VALUES (?, ?, ?, ?, ?, ?)");
                        products.forEach(p => {
                            stmt.run(p.id, p.name, p.category, p.price, p.description, p.in_stock ? 1 : 0);
                        });
                        stmt.finalize();
                        console.log("Database seeded successfully.");
                    } catch (e) {
                        console.log("Could not seed database (catalog.json might be missing).", e.message);
                    }
                }
                resolve();
            });
        });
    });
}

function searchProducts(query) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM products WHERE name LIKE ? OR description LIKE ? OR category LIKE ? LIMIT 10`;
        const wildQuery = `%${query}%`;
        db.all(sql, [wildQuery, wildQuery, wildQuery], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function getAllProducts() {
    return new Promise((resolve, reject) => {
        db.all("SELECT * FROM products", (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function placeOrder(userPhone, productId) {
    return new Promise((resolve, reject) => {
        const sql = `INSERT INTO orders (user_phone, product_id, status) VALUES (?, ?, 'confirmed')`;
        db.run(sql, [userPhone, productId], function(err) {
            if (err) reject(err);
            else {
                db.get("SELECT * FROM orders WHERE order_id = ?", [this.lastID], (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                });
            }
        });
    });
}

function checkOrders(userPhone) {
    return new Promise((resolve, reject) => {
        const sql = `
            SELECT o.order_id, o.status, o.created_at, p.name as product_name, p.price 
            FROM orders o 
            JOIN products p ON o.product_id = p.id 
            WHERE o.user_phone = ? 
            ORDER BY o.created_at DESC
        `;
        db.all(sql, [userPhone], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

module.exports = {
    initDB,
    searchProducts,
    getAllProducts,
    placeOrder,
    checkOrders
};
