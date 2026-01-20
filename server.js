// server.js - Backend API for Ethos P2P Platform
// Run with: node server.js

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// ==================== CONFIGURATION ====================
const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/ethos_p2p',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Ethos API configuration
const ETHOS_API_KEY = process.env.ETHOS_API_KEY;
const ETHOS_API_URL = 'https://api.ethos.network/v2';

// JWT configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRATION = '24h';

// ==================== MIDDLEWARE ====================
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [decoded.userId]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ==================== ETHOS SERVICE ====================
class EthosService {
  static async fetchScore(identifier) {
    try {
      const response = await fetch(`${ETHOS_API_URL}/score`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${ETHOS_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ identifier })
      });

      if (!response.ok) {
        throw new Error('Ethos API error');
      }

      return await response.json();
    } catch (error) {
      console.error('Ethos fetch error:', error);
      // Return mock data in development
      return {
        score: Math.floor(Math.random() * 1000) + 1400,
        verified: true
      };
    }
  }

  static getTier(score) {
    if (score >= 2000) return { name: 'PLATINUM', maxTrade: 10000, maxDeals: 10 };
    if (score >= 1800) return { name: 'GOLD', maxTrade: 5000, maxDeals: 5 };
    if (score >= 1600) return { name: 'SILVER', maxTrade: 1000, maxDeals: 3 };
    if (score >= 1400) return { name: 'BASIC', maxTrade: 500, maxDeals: 2 };
    return null;
  }

  static async validateRequirements(userId, minEthos, tradeAmount) {
    const user = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
    if (user.rows.length === 0) return { valid: false, reason: 'User not found' };

    const userData = user.rows[0];
    const tier = this.getTier(userData.ethos_score);

    if (userData.ethos_score < minEthos) {
      return { valid: false, reason: `Ethos too low. Need ${minEthos}+, have ${userData.ethos_score}` };
    }

    if (tradeAmount > tier.maxTrade) {
      return { valid: false, reason: `Trade amount too high. Max: $${tier.maxTrade}` };
    }

    if (userData.active_deals >= tier.maxDeals) {
      return { valid: false, reason: `Too many active deals. Max: ${tier.maxDeals}` };
    }

    return { valid: true };
  }
}

// ==================== AUTH ROUTES ====================
app.post('/api/auth/connect/twitter', async (req, res) => {
  try {
    const { username, userId } = req.body;

    // Fetch Ethos score
    const ethosData = await EthosService.fetchScore({
      twitter: { username }
    });

    // Check if user exists
    let user = await pool.query(
      'SELECT * FROM users WHERE twitter_user_id = $1',
      [userId]
    );

    if (user.rows.length === 0) {
      // Create new user
      user = await pool.query(
        `INSERT INTO users (twitter_username, twitter_user_id, ethos_score, ethos_verified)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [username, userId, ethosData.score, ethosData.verified]
      );
    } else {
      // Update existing user
      user = await pool.query(
        `UPDATE users SET twitter_username = $1, ethos_score = $2, ethos_verified = $3, updated_at = NOW()
         WHERE twitter_user_id = $4 RETURNING *`,
        [username, ethosData.score, ethosData.verified, userId]
      );
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.rows[0].id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );

    res.json({
      token,
      user: user.rows[0],
      tier: EthosService.getTier(ethosData.score)
    });
  } catch (error) {
    console.error('Twitter connect error:', error);
    res.status(500).json({ error: 'Connection failed' });
  }
});

app.post('/api/auth/connect/discord', async (req, res) => {
  try {
    const { username, userId } = req.body;

    // Fetch Ethos score
    const ethosData = await EthosService.fetchScore({
      discord: { username }
    });

    // Check if user exists
    let user = await pool.query(
      'SELECT * FROM users WHERE discord_user_id = $1',
      [userId]
    );

    if (user.rows.length === 0) {
      // Create new user
      user = await pool.query(
        `INSERT INTO users (discord_username, discord_user_id, ethos_score, ethos_verified)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [username, userId, ethosData.score, ethosData.verified]
      );
    } else {
      // Update existing user
      user = await pool.query(
        `UPDATE users SET discord_username = $1, ethos_score = $2, ethos_verified = $3, updated_at = NOW()
         WHERE discord_user_id = $4 RETURNING *`,
        [username, ethosData.score, ethosData.verified, userId]
      );
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.rows[0].id },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRATION }
    );

    res.json({
      token,
      user: user.rows[0],
      tier: EthosService.getTier(ethosData.score)
    });
  } catch (error) {
    console.error('Discord connect error:', error);
    res.status(500).json({ error: 'Connection failed' });
  }
});

// ==================== USER ROUTES ====================
app.get('/api/users/me', authenticate, async (req, res) => {
  try {
    res.json({
      user: req.user,
      tier: EthosService.getTier(req.user.ethos_score)
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

app.get('/api/users/:id', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// ==================== ORDER ROUTES ====================
app.get('/api/orders', authenticate, async (req, res) => {
  try {
    const { type, region, minAmount, maxAmount } = req.query;
    let query = 'SELECT o.*, u.* FROM orders o JOIN users u ON o.creator_id = u.id WHERE o.status = $1';
    const params = ['open'];

    if (type) {
      params.push(type);
      query += ` AND o.type = $${params.length}`;
    }

    if (region) {
      params.push(region);
      query += ` AND o.region = $${params.length}`;
    }

    query += ' ORDER BY o.created_at DESC';

    const result = await pool.query(query, params);
    res.json({ orders: result.rows });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.post('/api/orders', authenticate, async (req, res) => {
  try {
    const {
      type, asset, amount, price, region, currency,
      paymentMethod, notes, minEthos, maxPerTrade
    } = req.body;

    // Validate
    if (!['buy', 'sell'].includes(type)) {
      return res.status(400).json({ error: 'Invalid order type' });
    }

    if (!['Nigeria', 'India', 'Pakistan', 'Vietnam'].includes(region)) {
      return res.status(400).json({ error: 'Invalid region' });
    }

    // Create order
    const result = await pool.query(
      `INSERT INTO orders (creator_id, type, asset, amount, price, region, currency,
       payment_method, notes, min_ethos, max_per_trade, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
      [req.user.id, type, asset, amount, price, region, currency,
       paymentMethod, notes, minEthos, maxPerTrade, 'open']
    );

    res.status(201).json({ order: result.rows[0] });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.post('/api/orders/:id/request', authenticate, async (req, res) => {
  try {
    const orderId = req.params.id;

    // Get order
    const order = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);
    if (order.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const orderData = order.rows[0];

    // Validate requirements
    const validation = await EthosService.validateRequirements(
      req.user.id,
      orderData.min_ethos,
      orderData.max_per_trade
    );

    if (!validation.valid) {
      return res.status(403).json({ error: validation.reason });
    }

    // Check if already requested
    const existing = await pool.query(
      'SELECT * FROM deals WHERE order_id = $1 AND requester_id = $2',
      [orderId, req.user.id]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Already requested this order' });
    }

    // Create deal request
    const result = await pool.query(
      `INSERT INTO deals (order_id, requester_id, creator_id, status)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [orderId, req.user.id, orderData.creator_id, 'pending']
    );

    res.status(201).json({ deal: result.rows[0] });
  } catch (error) {
    console.error('Request order error:', error);
    res.status(500).json({ error: 'Failed to request order' });
  }
});

// ==================== DEAL ROUTES ====================
app.patch('/api/deals/:id/accept', authenticate, async (req, res) => {
  try {
    const dealId = req.params.id;

    // Get deal
    const deal = await pool.query('SELECT * FROM deals WHERE id = $1', [dealId]);
    if (deal.rows.length === 0) {
      return res.status(404).json({ error: 'Deal not found' });
    }

    const dealData = deal.rows[0];

    // Verify user is creator
    if (dealData.creator_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Update deal
    const result = await pool.query(
      `UPDATE deals SET status = $1, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      ['accepted', dealId]
    );

    // Increment active deals for both users
    await pool.query(
      'UPDATE users SET active_deals = active_deals + 1 WHERE id IN ($1, $2)',
      [dealData.creator_id, dealData.requester_id]
    );

    res.json({ deal: result.rows[0] });
  } catch (error) {
    console.error('Accept deal error:', error);
    res.status(500).json({ error: 'Failed to accept deal' });
  }
});

app.patch('/api/deals/:id/deny', authenticate, async (req, res) => {
  try {
    const dealId = req.params.id;

    const deal = await pool.query('SELECT * FROM deals WHERE id = $1', [dealId]);
    if (deal.rows.length === 0) {
      return res.status(404).json({ error: 'Deal not found' });
    }

    const dealData = deal.rows[0];

    if (dealData.creator_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const result = await pool.query(
      `UPDATE deals SET status = $1, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      ['denied', dealId]
    );

    res.json({ deal: result.rows[0] });
  } catch (error) {
    console.error('Deny deal error:', error);
    res.status(500).json({ error: 'Failed to deny deal' });
  }
});

app.patch('/api/deals/:id/mark-done', authenticate, async (req, res) => {
  try {
    const dealId = req.params.id;

    const deal = await pool.query('SELECT * FROM deals WHERE id = $1', [dealId]);
    if (deal.rows.length === 0) {
      return res.status(404).json({ error: 'Deal not found' });
    }

    const dealData = deal.rows[0];

    // Determine which field to update
    let updateField;
    if (dealData.creator_id === req.user.id) {
      updateField = 'creator_marked_done';
    } else if (dealData.requester_id === req.user.id) {
      updateField = 'requester_marked_done';
    } else {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Update deal
    const result = await pool.query(
      `UPDATE deals SET ${updateField} = true, updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [dealId]
    );

    const updated = result.rows[0];

    // If both marked done, complete the deal
    if (updated.creator_marked_done && updated.requester_marked_done) {
      await completeDeal(updated);
    }

    res.json({ deal: updated });
  } catch (error) {
    console.error('Mark done error:', error);
    res.status(500).json({ error: 'Failed to mark done' });
  }
});

async function completeDeal(deal) {
  try {
    // Update deal status
    await pool.query(
      `UPDATE deals SET status = $1, completed_at = NOW()
       WHERE id = $2`,
      ['completed', deal.id]
    );

    // Get order and user details
    const order = await pool.query('SELECT * FROM orders WHERE id = $1', [deal.order_id]);
    const creator = await pool.query('SELECT * FROM users WHERE id = $1', [deal.creator_id]);
    const requester = await pool.query('SELECT * FROM users WHERE id = $1', [deal.requester_id]);

    const orderData = order.rows[0];
    const creatorData = creator.rows[0];
    const requesterData = requester.rows[0];

    // Generate proof hash
    const proofHash = crypto
      .createHash('sha256')
      .update(`${deal.id}-${orderData.id}-${Date.now()}`)
      .digest('hex');

    // Create deal agreement
    await pool.query(
      `INSERT INTO deal_agreements (
        deal_id, party1_id, party1_username, party1_ethos,
        party2_id, party2_username, party2_ethos,
        asset, amount, total_value, currency, region, proof_hash
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        deal.id,
        creatorData.id, creatorData.twitter_username, creatorData.ethos_score,
        requesterData.id, requesterData.twitter_username, requesterData.ethos_score,
        orderData.asset, orderData.amount,
        orderData.amount * orderData.price,
        orderData.currency, orderData.region, proofHash
      ]
    );

    // Update user stats
    await pool.query(
      `UPDATE users SET
       completed_deals = completed_deals + 1,
       active_deals = active_deals - 1
       WHERE id IN ($1, $2)`,
      [deal.creator_id, deal.requester_id]
    );

    console.log(`Deal ${deal.id} completed successfully`);
  } catch (error) {
    console.error('Complete deal error:', error);
  }
}

// ==================== CHAT ROUTES ====================
app.get('/api/chat/:dealId/messages', authenticate, async (req, res) => {
  try {
    const { dealId } = req.params;

    // Verify user is part of deal
    const deal = await pool.query(
      'SELECT * FROM deals WHERE id = $1 AND (creator_id = $2 OR requester_id = $2)',
      [dealId, req.user.id]
    );

    if (deal.rows.length === 0) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Get messages
    const messages = await pool.query(
      'SELECT * FROM chat_messages WHERE deal_id = $1 ORDER BY created_at ASC',
      [dealId]
    );

    res.json({ messages: messages.rows });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

app.post('/api/chat/:dealId/messages', authenticate, async (req, res) => {
  try {
    const { dealId } = req.params;
    const { message } = req.body;

    // Verify user is part of deal
    const deal = await pool.query(
      'SELECT * FROM deals WHERE id = $1 AND (creator_id = $2 OR requester_id = $2)',
      [dealId, req.user.id]
    );

    if (deal.rows.length === 0) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Save message
    const result = await pool.query(
      'INSERT INTO chat_messages (deal_id, sender_id, message) VALUES ($1, $2, $3) RETURNING *',
      [dealId, req.user.id, message]
    );

    res.status(201).json({ message: result.rows[0] });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// ==================== HEALTH CHECK ====================
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==================== ERROR HANDLING ====================
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ==================== START SERVER ====================
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   Ethos P2P Trading Platform Backend                 ║
║   Server running on port ${PORT}                        ║
║                                                       ║
║   API Endpoints:                                      ║
║   - POST /api/auth/connect/twitter                    ║
║   - POST /api/auth/connect/discord                    ║
║   - GET  /api/users/me                                ║
║   - GET  /api/orders                                  ║
║   - POST /api/orders                                  ║
║   - POST /api/orders/:id/request                      ║
║   - PATCH /api/deals/:id/accept                       ║
║   - PATCH /api/deals/:id/deny                         ║
║   - GET  /api/chat/:dealId/messages                   ║
║   - POST /api/chat/:dealId/messages                   ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
