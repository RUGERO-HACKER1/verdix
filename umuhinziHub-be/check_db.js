const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || "postgresql://umuhinzihub_user:9Oy0vb1R0q9hg4zUOTQVMI0Hl9AsSaGn@dpg-d3rm8bs9c44c73ar0rog-a.oregon-postgres.render.com/umuhinzihub_db",
    ssl: {
        rejectUnauthorized: false
    }
});

async function checkDb() {
    try {
        console.log('🔍 Checking database...');

        // Check contact_messages table schema
        const columns = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'contact_messages';
    `);
        console.log('\nTable Schema (contact_messages):');
        console.table(columns.rows);

        // Check recent messages
        const messages = await pool.query(`
      SELECT id, name, email, message, created_at, image_url 
      FROM contact_messages 
      ORDER BY created_at DESC 
      LIMIT 5;
    `);
        console.log('\nRecent Messages:');
        console.table(messages.rows);

        await pool.end();
    } catch (error) {
        console.error('❌ Error:', error);
        await pool.end();
    }
}

checkDb();
