// Run database migrations for conversation system
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

async function runMigrations() {
    try {
        console.log('🚀 Starting conversation system migration...\n');

        // 1. Create conversation_messages table
        console.log('📝 Creating conversation_messages table...');
        await pool.query(`
      CREATE TABLE IF NOT EXISTS conversation_messages (
          id SERIAL PRIMARY KEY,
          contact_message_id UUID REFERENCES contact_messages(id) ON DELETE CASCADE,
          sender_id UUID,
          sender_type VARCHAR(20) NOT NULL CHECK (sender_type IN ('user', 'admin')),
          sender_email VARCHAR(255) NOT NULL,
          sender_name VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          image_url TEXT,
          is_read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT NOW()
      );
    `);
        console.log('✅ conversation_messages table created\n');

        // 2. Add has_replies column to contact_messages if not exists
        console.log('📝 Adding has_replies column to contact_messages...');
        await pool.query(`
      DO $$
      BEGIN
          IF NOT EXISTS (
              SELECT 1 
              FROM information_schema.columns 
              WHERE table_name = 'contact_messages' 
              AND column_name = 'has_replies'
          ) THEN
              ALTER TABLE contact_messages ADD COLUMN has_replies BOOLEAN DEFAULT FALSE;
              RAISE NOTICE 'Column has_replies added to contact_messages table';
          ELSE
              RAISE NOTICE 'Column has_replies already exists';
          END IF;
      END $$;
    `);
        console.log('✅ has_replies column added\n');

        // 3. Create indexes
        console.log('📝 Creating indexes...');
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_conversation_messages_contact_id ON conversation_messages(contact_message_id);`);
        await pool.query(`CREATE INDEX IF NOT EXISTS idx_conversation_messages_sender_email ON conversation_messages(sender_email);`);
        console.log('✅ Indexes created\n');

        // Verify
        console.log('🔍 Verifying migration...\n');
        const tableExists = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'conversation_messages'
      );
    `);
        console.log(`conversation_messages table exists: ${tableExists.rows[0].exists}`);

        await pool.end();
        console.log('\n🎉 Migration completed successfully!');

    } catch (error) {
        console.error('❌ Migration error:', error.message);
        console.error(error);
        await pool.end();
        process.exit(1);
    }
}

runMigrations();
