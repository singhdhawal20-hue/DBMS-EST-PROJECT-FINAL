const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db/connection');
require('dotenv').config();

const app = express();

// 1. Middlewares
app.use(cors());
app.use(express.json());

// 2. Database Connection Check
async function checkConnection() {
    try {
        const connection = await db.getConnection();
        console.log('✅ DATABASE CONNECTED: Connected to "' + process.env.DB_NAME + '"');
        connection.release();
    } catch (err) {
        console.error('❌ DATABASE ERROR: Could not connect to MySQL.');
        console.error('Error Details:', err.message);
    }
}
checkConnection();

// 3. API Endpoints

// Dashboard Stats
app.get('/api/dashboard', async (req, res) => {
    try {
        const [products] = await db.execute('SELECT COUNT(*) as count FROM Product');
        const [suppliers] = await db.execute('SELECT COUNT(*) as count FROM Supplier');
        const [sales] = await db.execute('SELECT SUM(Total_Amount) as revenue FROM Sale');
        const [lowStock] = await db.execute('SELECT COUNT(*) as count FROM LowStock_View');
        res.json({
            totalProducts: products[0].count,
            totalSuppliers: suppliers[0].count,
            totalRevenue: sales[0].revenue || 0,
            lowStockItems: lowStock[0].count
        });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Products
app.get('/api/products', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Product');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/products', async (req, res) => {
    const { product_name, description, unit_price, reorder_level } = req.body;
    try {
        await db.execute('INSERT INTO Product (Product_Name, Description, Unit_Price, Reorder_Level) VALUES (?, ?, ?, ?)', 
            [product_name, description, unit_price, reorder_level]);
        res.json({ message: 'Product Added Successfully' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Suppliers
app.get('/api/suppliers', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Supplier');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/suppliers/:id/catalog', async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.execute('SELECT * FROM Supplier_Catalog_View WHERE Supplier_ID = ?', [id]);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/suppliers/:id/catalog', async (req, res) => {
    const { id } = req.params;
    const { product_id, base_price, supplier_stock } = req.body;
    try {
        await db.execute(`
            INSERT INTO Supplier_Product (Supplier_ID, Product_ID, Base_Price, Supplier_Stock)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                Base_Price = VALUES(Base_Price), 
                Supplier_Stock = VALUES(Supplier_Stock)
        `, [id, product_id, base_price, supplier_stock]);
        res.json({ message: 'Catalog Updated Successfully' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/suppliers', async (req, res) => {
    const { supplier_name, contact_person, phone, email, address } = req.body;
    try {
        await db.execute('INSERT INTO Supplier (Supplier_Name, Contact_Person, Phone, Email, Address) VALUES (?, ?, ?, ?, ?)', 
            [supplier_name, contact_person, phone, email, address]);
        res.json({ message: 'Supplier Added Successfully' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Purchases
app.get('/api/purchases', async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT p.*, pr.Product_Name, s.Supplier_Name 
            FROM Purchase p 
            JOIN Product pr ON p.Product_ID = pr.Product_ID 
            JOIN Supplier s ON p.Supplier_ID = s.Supplier_ID
            ORDER BY p.Purchase_Date DESC
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/purchases', async (req, res) => {
    const { product_id, supplier_id, quantity, unit_cost } = req.body;
    try {
        await db.execute('CALL Add_Purchase(?, ?, ?, ?)', [product_id, supplier_id, quantity, unit_cost]);
        res.json({ message: 'Purchase Recorded and Stock Updated' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Sales
app.get('/api/sales', async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT s.*, pr.Product_Name 
            FROM Sale s 
            JOIN Product pr ON s.Product_ID = pr.Product_ID 
            ORDER BY s.Sale_Date DESC
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/sales', async (req, res) => {
    const { product_id, customer_name, quantity, unit_price } = req.body;
    try {
        await db.execute('CALL Process_Sale(?, ?, ?, ?)', [product_id, customer_name, quantity, unit_price]);
        res.json({ message: 'Sale Processed and Stock Updated' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Discounts
app.get('/api/discounts', async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT d.*, pr.Product_Name, s.Supplier_Name 
            FROM DiscountedProducts d 
            JOIN Product pr ON d.Product_ID = pr.Product_ID 
            JOIN Supplier s ON d.Supplier_ID = s.Supplier_ID
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/discounts', async (req, res) => {
    const { product_id, supplier_id, discount_percentage, start_date, end_date } = req.body;
    try {
        await db.execute('CALL Add_Discount(?, ?, ?, ?, ?)', [product_id, supplier_id, discount_percentage, start_date, end_date]);
        res.json({ message: 'Discount Added Successfully' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Low Stock View
app.get('/api/low-stock', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM LowStock_View');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Audit Log
app.get('/api/audit', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM Audit_Log ORDER BY Timestamp DESC LIMIT 100');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// 4. Static Files
app.use(express.static(path.join(__dirname, 'public')));

// 5. Catch-all
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 APP STARTED: http://localhost:${PORT}`);
});
