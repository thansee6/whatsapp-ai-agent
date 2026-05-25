const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'db.sqlite');
const db = new sqlite3.Database(dbPath);

const keralaProducts = [
    // RICE VARIETIES (Different kinds and different brands)
    { id: 'rice_001', name: 'Pavizham Palakkadan Matta Rice 5kg', category: 'Rice & Grains', price: 6.50, desc: 'Premium quality double-boiled Palakkadan Matta rice by Pavizham. Rich in nutrients.' },
    { id: 'rice_002', name: 'Double Horse Vadi Matta Rice 5kg', category: 'Rice & Grains', price: 7.20, desc: 'High-quality Vadi Matta rice, cleaned and sorted by Double Horse. Traditional Kerala taste.' },
    { id: 'rice_003', name: 'Nirapara Jaya Rice 5kg', category: 'Rice & Grains', price: 5.99, desc: 'Premium Jaya rice by Nirapara. Easy to digest and perfect for daily meals.' },
    { id: 'rice_004', name: 'India Gate Basmati Rice Super 1kg', category: 'Rice & Grains', price: 4.50, desc: 'India Gate Super Basmati Rice. Aged, fragrant long-grain rice for Biryani.' },
    { id: 'rice_005', name: 'Daawat Rozana Basmati Rice 1kg', category: 'Rice & Grains', price: 3.80, desc: 'Daawat Rozana Basmati Rice. Perfect for daily cooking, aromatic and fluffy.' },
    { id: 'rice_006', name: 'Elite Kuruva Rice 5kg', category: 'Rice & Grains', price: 6.10, desc: 'Elite brand double-boiled Kuruva rice. A popular choice in Kerala.' },

    // COCONUT OILS
    { id: 'oil_001', name: 'Kerafed Kera Pure Coconut Oil 1L', category: 'Oils & Ghee', price: 4.80, desc: '100% pure double-filtered coconut oil from Kerafed Kerala. Perfect for cooking and hair.' },
    { id: 'oil_002', name: 'Double Horse Roasted Coconut Oil 1L', category: 'Oils & Ghee', price: 5.20, desc: 'Double Horse roasted coconut oil. Rich aroma and traditional taste for Kerala curries.' },
    { id: 'oil_003', name: 'Coco-Kerala Pure Coconut Oil 1L', category: 'Oils & Ghee', price: 4.50, desc: 'Natural, unadulterated pure coconut oil from local cooperatives.' },

    // CURRY POWDERS & SPICES (Same kind, different brands)
    { id: 'spice_001', name: 'Eastern Chili Powder 250g', category: 'Spices & Masalas', price: 1.80, desc: 'Finely ground hot red chili powder by Eastern. Adds perfect color and heat.' },
    { id: 'spice_002', name: 'Nirapara Kashmiri Chili Powder 250g', category: 'Spices & Masalas', price: 2.30, desc: 'Nirapara Kashmiri red chili powder. Mild heat but gives curries a vibrant red color.' },
    { id: 'spice_003', name: 'Eastern Turmeric Powder 250g', category: 'Spices & Masalas', price: 1.50, desc: 'High-curcumin turmeric powder by Eastern Spices.' },
    { id: 'spice_004', name: 'Saras Turmeric Powder 250g', category: 'Spices & Masalas', price: 1.40, desc: 'Pure turmeric powder sourced from local farmers by Saras.' },
    { id: 'spice_005', name: 'Kitchen Treasures Garam Masala 100g', category: 'Spices & Masalas', price: 1.20, desc: 'Aromatic spice blend for chicken, meat, and vegetable curries.' },
    { id: 'spice_006', name: 'Eastern Chicken Masala 100g', category: 'Spices & Masalas', price: 1.10, desc: 'Traditional Kerala style chicken curry spice mix by Eastern.' },

    // TEA & COFFEE
    { id: 'beverage_001', name: 'Kannan Devan Duet Tea 250g', category: 'Tea & Coffee', price: 2.20, desc: 'Strong Munnar tea blend by Kannan Devan. High aroma and refreshing taste.' },
    { id: 'beverage_002', name: 'AVT Premium Dust Tea 250g', category: 'Tea & Coffee', price: 2.40, desc: 'Extra strong AVT Premium dust tea. Perfect for making traditional Kerala strong milk tea.' },
    { id: 'beverage_003', name: 'Bru Instant Coffee 100g', category: 'Tea & Coffee', price: 3.10, desc: 'Bru Instant Coffee powder, a fine blend of Robusta and Arabica beans.' },
    { id: 'beverage_004', name: 'Narasus Udayam Coffee 200g', category: 'Tea & Coffee', price: 2.90, desc: 'Traditional filter coffee blend with chicory by Narasus.' },

    // SNACKS & TRADITIONAL KERALA ITEMS
    { id: 'kerala_001', name: 'Kerala Banana Chips 250g', category: 'Snacks', price: 2.00, desc: 'Crispy, thin banana chips fried in 100% pure coconut oil.' },
    { id: 'kerala_002', name: 'Sarkara Varatti (Jaggery Banana Chips) 250g', category: 'Snacks', price: 2.50, desc: 'Thick cut banana pieces coated in sweet jaggery and spices.' },
    { id: 'kerala_003', name: 'Kerala Pappadam 1 Packet', category: 'Snacks', price: 0.60, desc: 'Traditional fluffy Kerala papadams (contains approx. 15 pieces).' },
    { id: 'kerala_004', name: 'Double Horse Roasted Rava (Suji) 1kg', category: 'Provisions', price: 1.60, desc: 'Pre-roasted rava by Double Horse. Perfect for making quick Upma or Kesari.' },
    { id: 'kerala_005', name: 'Elite Roasted Rice Powder (Puttu Podi) 1kg', category: 'Provisions', price: 1.80, desc: 'Coarse roasted rice powder by Elite. Ideal for making soft, traditional Kerala Puttu.' },
    { id: 'kerala_006', name: 'Nirapara Appam/Idiyappam Podi 1kg', category: 'Provisions', price: 1.90, desc: 'Finely ground rice flour for soft Appams and Idiyappams.' },

    // FRESH PRODUCE & LOCAL ITEMS
    { id: 'fresh_001', name: 'Nendran Banana 1kg', category: 'Fresh Produce', price: 1.50, desc: 'Local ripe Kerala Nendran bananas, highly nutritious and sweet.' },
    { id: 'fresh_002', name: 'Fresh Grated Coconut 250g', category: 'Fresh Produce', price: 1.10, desc: 'Freshly grated coconut, vacuum packed for freshness. Staple for Kerala cooking.' }
];

db.serialize(() => {
    // Clear existing products to build a clean Kerala grocery store catalog!
    db.run("DELETE FROM products", (err) => {
        if (err) console.error("Error clearing database:", err);
    });

    const stmt = db.prepare("INSERT INTO products (id, name, category, price, description, in_stock) VALUES (?, ?, ?, ?, ?, 1)");
    
    keralaProducts.forEach(p => {
        stmt.run(p.id, p.name, p.category, p.price, p.desc);
    });
    
    stmt.finalize();
    console.log(`Successfully seeded database with ${keralaProducts.length} traditional Kerala store products!`);
});

db.close();
