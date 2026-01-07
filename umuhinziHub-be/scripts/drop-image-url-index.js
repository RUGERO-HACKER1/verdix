const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

// Use the same connection config as the main app
const poolConfig = process.env.DATABASE_URL 
  ? { 
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false }
    }
  : {
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'umuhinzihub',
      password: process.env.DB_PASSWORD || '',
      port: parseInt(process.env.DB_PORT || '5432'),
      ssl: false
    };

const pool = new Pool(poolConfig);

async function runMigration() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Dropping index on image_url column...');
    
    const migrationPath = path.join(__dirname, '../migrations/drop_image_url_index.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await client.query(migrationSQL);
    
    // Verify the index was dropped
    const checkResult = await client.query(`
      SELECT indexname 
      FROM pg_indexes 
      WHERE tablename = 'contact_messages' AND indexname = 'idx_contact_messages_image_url'
    `);
    
    if (checkResult.rows.length === 0) {
      console.log('✅ Migration completed successfully!');
      console.log('✅ Index idx_contact_messages_image_url has been dropped');
    } else {
      console.log('⚠️  Index still exists. This might be okay if it was already dropped.');
    }
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('Full error:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration()
  .then(() => {
    console.log('✅ Script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });








