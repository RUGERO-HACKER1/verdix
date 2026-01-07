-- Verdix Database Refactor Migration
-- Adding fields to support smart farming logic

-- 1. Update Users Table with Farm Profile Data
DO $$
BEGIN
    -- Phone Number
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'phone_number') THEN
        ALTER TABLE users ADD COLUMN phone_number VARCHAR(20) UNIQUE;
    END IF;

    -- Location Data (JSONB is better for structured data like {lat, lng, town})
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'location_data') THEN
        ALTER TABLE users ADD COLUMN location_data JSONB;
    END IF;

    -- Farm Size
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'farm_size') THEN
        ALTER TABLE users ADD COLUMN farm_size FLOAT; -- in hectares
    END IF;

    -- Water Source
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'water_source_type') THEN
        ALTER TABLE users ADD COLUMN water_source_type VARCHAR(50); -- 'river', 'well', 'borehole', 'tank', 'rain_fed'
    END IF;

    -- Daily Water Capacity
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'daily_water_capacity') THEN
        ALTER TABLE users ADD COLUMN daily_water_capacity FLOAT; -- liters per day
    END IF;
END $$;

-- 2. Update Crops Table with Irrigation Details
DO $$
BEGIN
    -- Planted Area
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'crops' AND column_name = 'planted_area') THEN
        ALTER TABLE crops ADD COLUMN planted_area FLOAT; -- hectares
    END IF;

    -- Irrigation Method
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'crops' AND column_name = 'irrigation_method') THEN
        ALTER TABLE crops ADD COLUMN irrigation_method VARCHAR(50); -- 'bucket', 'drip', 'furrow'
    END IF;

    -- Water Needs (Calculated)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'crops' AND column_name = 'water_needs_per_day') THEN
        ALTER TABLE crops ADD COLUMN water_needs_per_day FLOAT; -- liters needed per day
    END IF;
END $$;
