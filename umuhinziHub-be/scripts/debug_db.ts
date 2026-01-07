import pool from '../src/config/database';
import '../src/services/geminiClient';


(async () => {
    try {
        console.log("Connecting to DB...");
        const res = await pool.query('SELECT NOW()');
        console.log("DB Connected:", res.rows[0]);
        process.exit(0);
    } catch (e) {
        console.error("DB Error:", e);
        process.exit(1);
    }
})();
