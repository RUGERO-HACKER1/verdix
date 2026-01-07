-- Phase 2 Expansion: Marketplace and Finance

-- 1. Marketplace Products Table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'Seed', 'Fertilizer', 'Tool'
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(255),
    supplier VARCHAR(255) DEFAULT 'Verdix Official',
    stock_quantity INTEGER DEFAULT 100,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed initial data
INSERT INTO products (name, category, description, price, image_url, supplier)
VALUES 
('Hybrid Maize Seeds (5kg)', 'Seed', 'Drought-resistant maize seeds suitable for all regions.', 4500.00, 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&q=80&w=300', 'Rwanda Agriculture Board'),
('NPK 17-17-17 Fertilizer', 'Fertilizer', 'Balanced fertilizer for vegetative growth.', 12000.00, 'https://images.unsplash.com/photo-1628519881358-3193c72b8344?auto=format&fit=crop&q=80&w=300', 'Yara Rwanda'),
('Iron Hoe (Isuka)', 'Tools', 'Durable handcrafted hoe for daily farming.', 2500.00, 'https://images.unsplash.com/photo-1616428757049-74d75d29074b?auto=format&fit=crop&q=80&w=300', 'Local Artisans'),
('Organic Pest Repellent', 'Pesticide', 'Safe, organic spray for common pests.', 3500.00, 'https://images.unsplash.com/photo-1595123550441-d377e017de6a?auto=format&fit=crop&q=80&w=300', 'GreenCare');

-- 2. Financial Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
    category VARCHAR(50) NOT NULL, -- 'Harvest', 'Seeds', 'Labor', 'Equipment', 'Other'
    amount DECIMAL(12, 2) NOT NULL,
    description TEXT,
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster querying by user
CREATE INDEX idx_transactions_user ON transactions(user_id);
