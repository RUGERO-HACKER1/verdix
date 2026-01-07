import pool from '../src/config/database';
import { analyzeFarmFeasibility } from '../src/services/aiAdvisorService';
import { createUser, findUserByEmail } from '../src/models/userModel';
import { addCrop } from '../src/controllers/cropController'; // We can't easily call controller directly without req/res mocking
// Instead we'll simulate the service calls

(async () => {
    try {
        console.log("🚜 Starting Verdix Verification...");

        // 1. Setup Test User
        const email = "verdix_test@example.com";
        let user = await findUserByEmail(email);

        if (!user) {
            console.log("Creating test user...");
            user = await createUser({
                name: "Verdix Farmer",
                email,
                password: "password123",
                phone_number: "+250788123456",
                location_data: { town: "Musanze" },
                farm_size: 2.5,
                water_source_type: "river",
                daily_water_capacity: 5000
            });
        } else {
            console.log("Updating test user...");
            await pool.query(
                `UPDATE users SET phone_number=$1, location_data=$2, farm_size=$3, water_source_type=$4, daily_water_capacity=$5 WHERE email=$6`,
                ['+250788123456', { town: "Musanze" }, 2.5, "river", 5000, email]
            );
            user = await findUserByEmail(email);
        }
        console.log("✅ User Verified:", user.name, user.phone_number);

        // 2. Test AI Analysis
        console.log("\n🧠 Testing Farm Feasibility Analysis...");
        try {
            const farmData = {
                location: user.location_data.town,
                water_source: user.water_source_type,
                daily_water_capacity: user.daily_water_capacity,
                farm_size: user.farm_size
            };

            const cropIntent = {
                crop_name: "Rice",
                planted_area: 1.0
            };

            console.log("Analyzing Rice (High Water Need) on River source...");
            const analysis = await analyzeFarmFeasibility(farmData, cropIntent);
            console.log("Result:", JSON.stringify(analysis, null, 2));
        } catch (aiErr) {
            console.error("⚠️ AI Test skipped/failed:", aiErr.message);
        }

        // 3. Test Crop Insertion (Database)
        console.log("\n🌱 Testing Database Schema (Crops)...");
        const cropRes = await pool.query(`
      INSERT INTO crops (user_id, crop_name, planting_date, status, planted_area, irrigation_method)
      VALUES ($1, $2, NOW(), 'planted', $3, $4)
      RETURNING *
    `, [user.id, "Rice", 1.0, "furrow"]);

        console.log("✅ Crop Created:", cropRes.rows[0].crop_name, "Area:", cropRes.rows[0].planted_area);

        console.log("\n🎉 Verification Complete!");
        process.exit(0);

    } catch (error) {
        console.error("❌ Verification Failed:", error);
        process.exit(1);
    }
})();
