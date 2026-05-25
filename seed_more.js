const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'db.sqlite');
const db = new sqlite3.Database(dbPath);

const newProducts = [
    { id: 'prod_008', name: 'Basmati Rice 5kg', category: 'Groceries', price: 12.99, desc: 'Premium long-grain aged Basmati rice.' },
    { id: 'prod_009', name: 'Organic Green Tea', category: 'Groceries', price: 6.50, desc: 'Box of 50 organic green tea bags packed with antioxidants.' },
    { id: 'prod_010', name: "Men's Running Shoes", category: 'Clothing', price: 89.99, desc: 'Lightweight breathable running shoes. Available in sizes 8-12.' },
    { id: 'prod_011', name: "Women's Yoga Pants", category: 'Clothing', price: 34.00, desc: 'High-waisted, moisture-wicking yoga pants. Sizes XS-XXL.' },
    { id: 'prod_012', name: '4K Ultra HD Smart TV', category: 'Electronics', price: 399.00, desc: '55-inch 4K LED Smart TV with built-in streaming apps.' },
    { id: 'prod_013', name: 'Bluetooth Portable Speaker', category: 'Electronics', price: 49.99, desc: 'Waterproof portable speaker with 12-hour playtime.' },
    { id: 'prod_014', name: 'Gaming Mouse Pad', category: 'Accessories', price: 15.00, desc: 'Extended size non-slip rubber base gaming mouse pad.' },
    { id: 'prod_015', name: 'Ergonomic Office Chair', category: 'Home', price: 159.00, desc: 'Mesh back office chair with adjustable lumbar support.' },
    { id: 'prod_016', name: 'Scented Soy Candle', category: 'Home', price: 18.50, desc: 'Lavender and Vanilla scented candle, 40-hour burn time.' },
    { id: 'prod_017', name: 'Stainless Steel Cookware Set', category: 'Home', price: 120.00, desc: '10-piece professional stainless steel pots and pans set.' },
    { id: 'prod_018', name: 'Yoga Mat', category: 'Fitness', price: 22.00, desc: 'Non-slip 6mm thick exercise mat with carrying strap.' },
    { id: 'prod_019', name: 'Dumbbell Set', category: 'Fitness', price: 55.00, desc: 'Adjustable dumbbell set for home workouts.' },
    { id: 'prod_020', name: 'Whole Bean Coffee', category: 'Groceries', price: 14.99, desc: '1lb bag of medium roast arabica coffee beans.' },
    { id: 'prod_021', name: 'Wireless Mouse', category: 'Electronics', price: 25.00, desc: 'Ergonomic wireless mouse with USB receiver.' },
    { id: 'prod_022', name: 'Sunglasses', category: 'Accessories', price: 29.99, desc: 'Polarized UV400 aviator sunglasses.' }
];

db.serialize(() => {
    const stmt = db.prepare("INSERT OR IGNORE INTO products (id, name, category, price, description, in_stock) VALUES (?, ?, ?, ?, ?, 1)");
    
    newProducts.forEach(p => {
        stmt.run(p.id, p.name, p.category, p.price, p.desc);
    });
    
    stmt.finalize();
    console.log(`Successfully added ${newProducts.length} new products to the database!`);
});

db.close();
