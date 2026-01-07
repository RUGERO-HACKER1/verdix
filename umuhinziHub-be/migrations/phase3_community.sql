-- Phase 3 Expansion: Knowledge Hub and Community

-- 1. Knowledge Hub Articles
CREATE TABLE IF NOT EXISTS articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'Pest Control', 'Soil Health', 'Market Tips'
    content TEXT NOT NULL,
    author VARCHAR(100) DEFAULT 'Verdix Expert',
    image_url VARCHAR(255),
    video_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Articles
INSERT INTO articles (title, category, content, image_url, author)
VALUES 
('Combating Fall Armyworm in Maize', 'Pest Control', 'Fall Armyworm is a major pest. Early detection is key. Check for egg masses on the underside of leaves and use pheromone traps for monitoring. Organic control includes neem oil...', 'https://images.unsplash.com/photo-1611776518167-76b6b7a2b2A1?auto=format&fit=crop&q=80&w=300', 'Dr. Gasana'),
('Best Practices for Coffee Mulching', 'Soil Health', 'Mulching helps retain soil moisture and suppress weeds. Use dry grass or banana leaves. Ensure the mulch is at least 5cm thick but keep it away from the direct stem to prevent rotting.', 'https://images.unsplash.com/photo-1596726615792-71c18e388f6e?auto=format&fit=crop&q=80&w=300', 'RAB Extension'),
('Understanding Market Price Fluctuations', 'Market Tips', 'Prices often drop during peak harvest. Consider storing non-perishable crops like maize and beans for 2-3 months to sell when supply decreases and prices rise.', 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&q=80&w=300', 'Verdix Market Analyst');

-- 2. Community Forum Posts
CREATE TABLE IF NOT EXISTS posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    image_url VARCHAR(255),
    likes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Comments (Simple structure for now)
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster feed loading
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
