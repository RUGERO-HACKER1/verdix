const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || "postgresql://umuhinzihub_user:9Oy0vb1R0q9hg4zUOTQVMI0Hl9AsSaGn@dpg-d3rm8bs9c44c73ar0rog-a.oregon-postgres.render.com/umuhinzihub_db",
    ssl: {
        rejectUnauthorized: false
    }
});

async function runFix() {
    try {
        console.log('🚀 Running fix migration...');

        const sqlPath = path.join(__dirname, 'migrations', 'add_image_url_to_conversation_messages.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('Executing SQL:', sql);

        await pool.query(sql);

        console.log('✅ Migration executed successfully!');

        // Verify
        console.log('🔍 Verifying schema...');
        const result = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'conversation_messages' 
      AND column_name = 'image_url';
    `);

        if (result.rows.length > 0) {
            console.log('✅ image_url column exists in conversation_messages');
        } else {
            console.error('❌ image_url column still missing!');
        }

        await pool.end();
    } catch (error) {
        console.error('❌ Error:', error);
        await pool.end();
        process.exit(1);
    }
}

runFix();
