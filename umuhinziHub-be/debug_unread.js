const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || "postgresql://umuhinzihub_user:9Oy0vb1R0q9hg4zUOTQVMI0Hl9AsSaGn@dpg-d3rm8bs9c44c73ar0rog-a.oregon-postgres.render.com/umuhinzihub_db",
    ssl: {
        rejectUnauthorized: false
    }
});

async function debugUnread() {
    try {
        console.log('🔍 Debugging unread count query...');

        // 1. Check table schema for conversation_messages
        console.log('\nChecking conversation_messages schema:');
        const columns = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'conversation_messages';
    `);
        console.table(columns.rows);

        // 2. Check table schema for contact_messages
        console.log('\nChecking contact_messages schema:');
        const contactColumns = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'contact_messages';
    `);
        console.table(contactColumns.rows);

        // 3. Try the failing query with a dummy email
        console.log('\nTesting query with dummy email...');
        const userEmail = 'test@example.com';
        const query = `
      SELECT COUNT(*) as count
      FROM conversation_messages conv
      INNER JOIN contact_messages cm ON conv.contact_message_id = cm.id
      WHERE cm.email = $1
      AND conv.sender_type = 'admin'
      AND conv.is_read = FALSE
    `;

        try {
            const result = await pool.query(query, [userEmail]);
            console.log('✅ Query success! Count:', result.rows[0].count);
        } catch (err) {
            console.error('❌ Query failed!');
            console.error('Error message:', err.message);
            console.error('Error code:', err.code);
            console.error('Detail:', err.detail);
            console.error('Hint:', err.hint);
        }

        await pool.end();
    } catch (error) {
        console.error('❌ Script error:', error);
        await pool.end();
    }
}

debugUnread();
