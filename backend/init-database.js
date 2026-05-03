const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initialize() {
    console.log('🚀 Starting Inventory Database Initialization...');
    
    // Connect without database first to create it
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASS || 'Hello_MYSQL',
        multipleStatements: true
    });

    const sqlFiles = [
        '../database/init.sql',
        '../database/procedures.sql',
        '../database/triggers.sql',
        '../database/seed.sql'
    ];

    try {
        for (const file of sqlFiles) {
            console.log(`📖 Executing: ${file}`);
            let content = fs.readFileSync(path.join(__dirname, file), 'utf8');
            
            // Remove DELIMITER statements
            content = content.replace(/DELIMITER \/\/|DELIMITER ;/g, '');
            // Replace // with ;
            content = content.replace(/\/\/(\s*)/g, ';$1');

            await connection.query(content);
            console.log(`✅ Success: ${file}`);
        }
        console.log('\n✨ DATABASE INITIALIZED SUCCESSFULLY');
    } catch (err) {
        console.error('❌ INITIALIZATION ERROR:', err.message);
    } finally {
        await connection.end();
    }
}

initialize();
