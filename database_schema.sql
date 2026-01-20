-- database_schema.sql
-- Run this file to create all necessary tables for Ethos P2P Platform

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==================== USERS TABLE ====================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Twitter credentials
    twitter_username VARCHAR(255),
    twitter_user_id VARCHAR(255) UNIQUE,
    
    -- Discord credentials
    discord_username VARCHAR(255),
    discord_user_id VARCHAR(255) UNIQUE,
    
    -- Ethos data
    ethos_score INTEGER NOT NULL DEFAULT 0,
    ethos_verified BOOLEAN DEFAULT false,
    
    -- Statistics
    completed_deals INTEGER DEFAULT 0,
    active_deals INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    -- Constraints
    CHECK (twitter_user_id IS NOT NULL OR discord_user_id IS NOT NULL),
    CHECK (ethos_score >= 0)
);

-- ==================== ORDERS TABLE ====================
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    creator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Order details
    type VARCHAR(10) NOT NULL CHECK (type IN ('buy', 'sell')),
    asset VARCHAR(50) NOT NULL,
    amount DECIMAL(20, 8) NOT NULL CHECK (amount > 0),
    price DECIMAL(20, 2) NOT NULL CHECK (price > 0),
    
    -- Location and payment
    region VARCHAR(50) NOT NULL CHECK (region IN ('Nigeria', 'India', 'Pakistan', 'Vietnam')),
    currency VARCHAR(10) NOT NULL,
    payment_method VARCHAR(100),
    
    -- Additional info
    notes TEXT,
    
    -- Requirements
    min_ethos INTEGER NOT NULL CHECK (min_ethos >= 1000),
    max_per_trade DECIMAL(20, 2) NOT NULL CHECK (max_per_trade > 0),
    
    -- Status
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ==================== DEALS TABLE ====================
CREATE TABLE IF NOT EXISTS deals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    creator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Status tracking
    status VARCHAR(20) DEFAULT 'pending' CHECK (
        status IN ('pending', 'accepted', 'denied', 'in_progress', 'completed', 'disputed')
    ),
    
    -- Completion tracking
    requester_marked_done BOOLEAN DEFAULT false,
    creator_marked_done BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT NOW(),
    
    -- Constraints
    CHECK (requester_id != creator_id)
);

-- ==================== DEAL AGREEMENTS TABLE ====================
-- Immutable records of completed deals
CREATE TABLE IF NOT EXISTS deal_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE RESTRICT,
    
    -- Party 1 (usually creator)
    party1_id UUID NOT NULL REFERENCES users(id),
    party1_username VARCHAR(255) NOT NULL,
    party1_ethos INTEGER NOT NULL,
    
    -- Party 2 (usually requester)
    party2_id UUID NOT NULL REFERENCES users(id),
    party2_username VARCHAR(255) NOT NULL,
    party2_ethos INTEGER NOT NULL,
    
    -- Transaction details
    asset VARCHAR(50) NOT NULL,
    amount DECIMAL(20, 8) NOT NULL,
    total_value DECIMAL(20, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    region VARCHAR(50) NOT NULL,
    
    -- Verification
    proof_hash VARCHAR(255) NOT NULL UNIQUE,
    
    -- Timestamp (immutable)
    created_at TIMESTAMP DEFAULT NOW()
);

-- ==================== CHAT MESSAGES TABLE ====================
CREATE TABLE IF NOT EXISTS chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Message content
    message TEXT NOT NULL,
    
    -- Metadata
    is_system_message BOOLEAN DEFAULT false,
    read_by_creator BOOLEAN DEFAULT false,
    read_by_requester BOOLEAN DEFAULT false,
    
    -- Timestamp (immutable for audit trail)
    created_at TIMESTAMP DEFAULT NOW()
);

-- ==================== NOTIFICATIONS TABLE ====================
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Notification details
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    
    -- Related entities
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    deal_id UUID REFERENCES deals(id) ON DELETE CASCADE,
    
    -- Status
    read BOOLEAN DEFAULT false,
    
    -- Timestamp
    created_at TIMESTAMP DEFAULT NOW()
);

-- ==================== DISPUTES TABLE ====================
-- For future dispute resolution system
CREATE TABLE IF NOT EXISTS disputes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE RESTRICT,
    
    -- Parties
    raised_by UUID NOT NULL REFERENCES users(id),
    against_user UUID NOT NULL REFERENCES users(id),
    
    -- Dispute details
    reason TEXT NOT NULL,
    evidence TEXT,
    
    -- Resolution
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
    resolution TEXT,
    resolved_by VARCHAR(50),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    resolved_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ==================== INDEXES ====================
-- Performance optimization

-- Users
CREATE INDEX IF NOT EXISTS idx_users_twitter ON users(twitter_user_id);
CREATE INDEX IF NOT EXISTS idx_users_discord ON users(discord_user_id);
CREATE INDEX IF NOT EXISTS idx_users_ethos ON users(ethos_score);

-- Orders
CREATE INDEX IF NOT EXISTS idx_orders_creator ON orders(creator_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_region ON orders(region);
CREATE INDEX IF NOT EXISTS idx_orders_type ON orders(type);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

-- Deals
CREATE INDEX IF NOT EXISTS idx_deals_order ON deals(order_id);
CREATE INDEX IF NOT EXISTS idx_deals_requester ON deals(requester_id);
CREATE INDEX IF NOT EXISTS idx_deals_creator ON deals(creator_id);
CREATE INDEX IF NOT EXISTS idx_deals_status ON deals(status);

-- Chat messages
CREATE INDEX IF NOT EXISTS idx_chat_deal ON chat_messages(deal_id);
CREATE INDEX IF NOT EXISTS idx_chat_sender ON chat_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_chat_created ON chat_messages(created_at);

-- Notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);

-- Deal agreements
CREATE INDEX IF NOT EXISTS idx_agreements_deal ON deal_agreements(deal_id);
CREATE INDEX IF NOT EXISTS idx_agreements_party1 ON deal_agreements(party1_id);
CREATE INDEX IF NOT EXISTS idx_agreements_party2 ON deal_agreements(party2_id);

-- ==================== TRIGGERS ====================
-- Auto-update updated_at timestamps

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_deals_updated_at
    BEFORE UPDATE ON deals
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_disputes_updated_at
    BEFORE UPDATE ON disputes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- ==================== VIEWS ====================
-- Useful queries as views

-- Active orders with creator info
CREATE OR REPLACE VIEW active_orders_with_creators AS
SELECT 
    o.*,
    u.twitter_username,
    u.discord_username,
    u.ethos_score as creator_ethos,
    u.completed_deals as creator_deals
FROM orders o
JOIN users u ON o.creator_id = u.id
WHERE o.status = 'open';

-- User statistics
CREATE OR REPLACE VIEW user_statistics AS
SELECT 
    u.id,
    u.twitter_username,
    u.discord_username,
    u.ethos_score,
    u.completed_deals,
    u.active_deals,
    COUNT(DISTINCT o.id) as total_orders_created,
    COUNT(DISTINCT CASE WHEN d.status = 'completed' THEN d.id END) as successful_deals,
    AVG(CASE WHEN d.status = 'completed' 
        THEN EXTRACT(EPOCH FROM (d.completed_at - d.created_at))/3600 
        END) as avg_deal_hours
FROM users u
LEFT JOIN orders o ON u.id = o.creator_id
LEFT JOIN deals d ON u.id = d.creator_id OR u.id = d.requester_id
GROUP BY u.id;

-- ==================== SAMPLE DATA (for testing) ====================
-- Uncomment to insert sample data

/*
INSERT INTO users (twitter_username, twitter_user_id, ethos_score, completed_deals)
VALUES 
    ('alice_trader', '123456', 1850, 24),
    ('bob_crypto', '234567', 1650, 15),
    ('carol_btc', '345678', 1920, 32);

INSERT INTO orders (creator_id, type, asset, amount, price, region, currency, min_ethos, max_per_trade, status)
VALUES 
    ((SELECT id FROM users WHERE twitter_username = 'alice_trader'), 
     'sell', 'BTC', 0.5, 45000, 'Nigeria', 'USD', 1600, 1000, 'open'),
    ((SELECT id FROM users WHERE twitter_username = 'bob_crypto'), 
     'buy', 'ETH', 2.0, 3200, 'India', 'INR', 1400, 500, 'open');
*/

-- ==================== COMPLETE ====================
-- Database schema created successfully!

SELECT 'Database schema created successfully!' as status;
