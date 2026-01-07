import pool from '../src/config/database';
import fs from 'fs';
import path from 'path';

const runMigration = async () => {
    try {
        console.log('🔌 Connecting to database...');
        const client = await pool.connect();
        console.log('✅ Connected.');

        const sqlPath = path.join(__dirname, '../migrations/rollback_expansion.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('📝 Running rollback: rollback_expansion.sql');
        await client.query(sql);

        console.log('✨ Rollback applied successfully!');
        client.release();
        process.exit(0);
    } catch (err) {
        console.error('❌ Rollback failed:', err);
        process.exit(1);
    }
};

runMigration();
