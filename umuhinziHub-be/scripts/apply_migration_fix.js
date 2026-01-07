const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    connectionString: "postgresql://umuhinzihub_user:9Oy0vb1R0q9hg4zUOTQVMI0Hl9AsSaGn@dpg-d3rm8bs9c44c73ar0rog-a.oregon-postgres.render.com/umuhinzihub_db",
    ssl: {
        rejectUnauthorized: false
    }
});

async function runFix() {
    try {
        console.log('🚀 Applying migration fix...');
        const sqlPath = path.join(__dirname, '../migrations/check_and_fix_conversation_messages.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        await pool.query(sql);
        console.log('✅ Migration applied successfully!');
    } catch (err) {
        console.error('❌ Migration failed:', err);
    } finally {
        await pool.end();
    }
}

runFix();
