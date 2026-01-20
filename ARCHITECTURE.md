# System Architecture

## Overview

The Ethos P2P Trading Platform is a decentralized trust-based marketplace that eliminates the need for collateral by leveraging social reputation scores from the Ethos Network.

## Architecture Layers

### 1. Frontend Layer (React SPA)

**Technology Stack:**
- React 18 (hooks-based)
- Vanilla CSS with CSS variables
- No build tools required (browser-native JSX via Babel)

**Key Components:**

```
App (Root)
├── Header
│   └── User profile indicator
├── SocialConnect
│   ├── Twitter OAuth
│   └── Discord OAuth
├── ProfileDisplay
│   ├── Ethos Score
│   ├── Connected Accounts
│   └── Deal Statistics
└── TradingPage
    ├── OrderForm
    │   └── Multi-step validation
    ├── OrderCard (Grid)
    │   ├── Creator profile
    │   ├── Order details
    │   └── Action buttons
    ├── RequestModal
    │   ├── Requester profile
    │   └── Accept/Deny actions
    ├── ChatModal
    │   ├── Message history
    │   ├── Order summary
    │   └── Completion controls
    └── DealAgreementModal
        └── Permanent deal record
```

**State Management:**
- React Context API for global state
- Local component state for UI interactions
- No external state management library needed

### 2. Backend Layer (Node.js + Express)

**Recommended Structure:**

```javascript
// server.js
const express = require('express');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(authMiddleware);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/deals', dealRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/ethos', ethosRoutes);
```

**API Endpoints:**

```
Authentication:
POST   /api/auth/connect/twitter    - OAuth Twitter
POST   /api/auth/connect/discord    - OAuth Discord
GET    /api/auth/session            - Get current session
POST   /api/auth/logout             - Logout user

Users:
GET    /api/users/me                - Get current user
GET    /api/users/:id               - Get user profile
PATCH  /api/users/me                - Update profile
GET    /api/users/me/deals          - Get user's deals

Orders:
GET    /api/orders                  - List orders (with filters)
POST   /api/orders                  - Create order
GET    /api/orders/:id              - Get order details
PATCH  /api/orders/:id              - Update order
DELETE /api/orders/:id              - Cancel order
POST   /api/orders/:id/request      - Request fulfillment

Deals:
GET    /api/deals                   - List deals
POST   /api/deals                   - Create deal
GET    /api/deals/:id               - Get deal details
PATCH  /api/deals/:id/accept        - Accept request
PATCH  /api/deals/:id/deny          - Deny request
PATCH  /api/deals/:id/complete      - Mark complete
GET    /api/deals/:id/agreement     - Get agreement card

Chat:
GET    /api/chat/:dealId/messages   - Get messages
POST   /api/chat/:dealId/messages   - Send message
WS     /api/chat/:dealId/live       - WebSocket connection

Ethos:
POST   /api/ethos/fetch-score       - Fetch Ethos score
GET    /api/ethos/validate          - Validate requirements
```

### 3. Database Layer (PostgreSQL)

**Schema Design:**

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twitter_username VARCHAR(255),
  twitter_user_id VARCHAR(255),
  discord_username VARCHAR(255),
  discord_user_id VARCHAR(255),
  ethos_score INTEGER NOT NULL,
  ethos_verified BOOLEAN DEFAULT false,
  completed_deals INTEGER DEFAULT 0,
  active_deals INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES users(id),
  type VARCHAR(10) NOT NULL, -- 'buy' or 'sell'
  asset VARCHAR(50) NOT NULL,
  amount DECIMAL(20, 8) NOT NULL,
  price DECIMAL(20, 2) NOT NULL,
  region VARCHAR(50) NOT NULL,
  currency VARCHAR(10) NOT NULL,
  payment_method VARCHAR(100),
  notes TEXT,
  min_ethos INTEGER NOT NULL,
  max_per_trade DECIMAL(20, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'open', -- open, in_progress, completed, cancelled
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Deals table
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id),
  requester_id UUID REFERENCES users(id),
  creator_id UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'pending', -- pending, accepted, denied, in_progress, completed
  requester_marked_done BOOLEAN DEFAULT false,
  creator_marked_done BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Deal agreements (immutable records)
CREATE TABLE deal_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID REFERENCES deals(id),
  party1_id UUID REFERENCES users(id),
  party1_username VARCHAR(255),
  party1_ethos INTEGER,
  party2_id UUID REFERENCES users(id),
  party2_username VARCHAR(255),
  party2_ethos INTEGER,
  asset VARCHAR(50),
  amount DECIMAL(20, 8),
  total_value DECIMAL(20, 2),
  currency VARCHAR(10),
  region VARCHAR(50),
  proof_hash VARCHAR(255), -- SHA-256 hash for verification
  created_at TIMESTAMP DEFAULT NOW()
);

-- Chat messages
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID REFERENCES deals(id),
  sender_id UUID REFERENCES users(id),
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_region ON orders(region);
CREATE INDEX idx_orders_creator ON orders(creator_id);
CREATE INDEX idx_deals_order ON deals(order_id);
CREATE INDEX idx_deals_status ON deals(status);
CREATE INDEX idx_chat_deal ON chat_messages(deal_id);
```

### 4. External Services Layer

**Ethos API Integration:**

```javascript
class EthosService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.ethos.network/v2';
  }

  async fetchScore(identifier) {
    const response = await fetch(`${this.baseUrl}/score`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ identifier })
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch Ethos score');
    }
    
    return await response.json();
  }

  async validateRequirements(userId, minScore) {
    const score = await this.getUserScore(userId);
    return score >= minScore;
  }

  async getTier(score) {
    if (score >= 2000) return 'PLATINUM';
    if (score >= 1800) return 'GOLD';
    if (score >= 1600) return 'SILVER';
    if (score >= 1400) return 'BASIC';
    return null;
  }
}
```

**OAuth Services:**

```javascript
// Twitter OAuth
class TwitterOAuthService {
  async getAuthUrl() {
    // Generate OAuth URL
  }
  
  async handleCallback(code) {
    // Exchange code for tokens
    // Fetch user profile
    // Return user data
  }
}

// Discord OAuth
class DiscordOAuthService {
  async getAuthUrl() {
    // Generate OAuth URL
  }
  
  async handleCallback(code) {
    // Exchange code for tokens
    // Fetch user profile
    // Return user data
  }
}
```

## Data Flow Diagrams

### Order Creation Flow

```
User → Frontend → Backend → Database
                    ↓
              Validate Ethos
                    ↓
              Create Order
                    ↓
              Return Order ID
                    ↓
Frontend ← Display Success
```

### Fulfillment Request Flow

```
Requester → Click Request → Validate Ethos
                              ↓
                         Check Limits
                              ↓
                         Send Request
                              ↓
Creator ← Notification ← Database
   ↓
Review Profile
   ↓
Accept/Deny
   ↓
Update Deal Status → Open Chat (if accepted)
```

### Deal Completion Flow

```
User 1 → Mark Done → Update Database
                         ↓
                    Check Both Marked
                         ↓
                    Generate Agreement
                         ↓
User 2 → Mark Done → Complete Deal
                         ↓
                    Create Agreement Card
                         ↓
Both Users ← Display Agreement ← Store Permanently
```

## Security Considerations

### 1. Authentication
- JWT tokens with short expiration
- Refresh token rotation
- HTTPS only in production
- CORS properly configured

### 2. Authorization
- User can only edit own orders
- Deal access limited to participants
- Chat restricted to deal parties
- Ethos score validation on every action

### 3. Data Validation
- Input sanitization
- SQL injection prevention (use parameterized queries)
- XSS protection
- Rate limiting on API endpoints

### 4. Ethos Score Integrity
- Cache scores with TTL
- Re-validate periodically
- Log score changes
- Prevent score manipulation

## Scalability Strategies

### 1. Database Optimization
- Proper indexing
- Query optimization
- Connection pooling
- Read replicas for analytics

### 2. Caching Layer
```javascript
// Redis caching
const cacheService = {
  async getEthosScore(userId) {
    const cached = await redis.get(`ethos:${userId}`);
    if (cached) return JSON.parse(cached);
    
    const score = await ethosAPI.fetchScore(userId);
    await redis.setex(`ethos:${userId}`, 3600, JSON.stringify(score));
    return score;
  }
};
```

### 3. Message Queue
```javascript
// Bull queue for async tasks
const dealQueue = new Bull('deals', {
  redis: redisConfig
});

dealQueue.process('create-agreement', async (job) => {
  const { dealId } = job.data;
  await generateDealAgreement(dealId);
});
```

### 4. WebSocket for Real-time
```javascript
// Socket.io for chat
io.on('connection', (socket) => {
  socket.on('join-deal', (dealId) => {
    socket.join(`deal:${dealId}`);
  });
  
  socket.on('message', (data) => {
    io.to(`deal:${data.dealId}`).emit('message', data);
  });
});
```

## Monitoring & Analytics

### Key Metrics
- Active users
- Orders created/completed
- Average Ethos score
- Deal completion rate
- Response time (accept/deny)
- Chat message volume
- Ethos tier distribution

### Logging
```javascript
// Winston logger
logger.info('Order created', {
  orderId,
  userId,
  amount,
  region,
  ethosScore
});

logger.error('Deal creation failed', {
  error: err.message,
  stack: err.stack,
  userId,
  orderId
});
```

## Deployment Architecture

### Production Setup

```
                     ┌─────────────┐
                     │   CDN/Edge  │
                     │  (Cloudflare)│
                     └──────┬──────┘
                            │
                     ┌──────▼──────┐
                     │ Load Balancer│
                     │   (Nginx)    │
                     └──────┬──────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
         ┌────▼────┐   ┌───▼────┐   ┌───▼────┐
         │ Node.js │   │Node.js │   │Node.js │
         │ Server 1│   │Server 2│   │Server 3│
         └────┬────┘   └────┬───┘   └────┬───┘
              │             │             │
              └─────────────┼─────────────┘
                            │
                     ┌──────▼──────┐
                     │  PostgreSQL │
                     │   Primary   │
                     └──────┬──────┘
                            │
                     ┌──────▼──────┐
                     │  PostgreSQL │
                     │   Replica   │
                     └─────────────┘
```

### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/dbname

# Ethos API
ETHOS_API_KEY=your_api_key_here
ETHOS_API_URL=https://api.ethos.network/v2

# OAuth
TWITTER_CLIENT_ID=your_client_id
TWITTER_CLIENT_SECRET=your_client_secret
DISCORD_CLIENT_ID=your_client_id
DISCORD_CLIENT_SECRET=your_client_secret

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRATION=1h

# Redis
REDIS_URL=redis://localhost:6379

# Server
PORT=3000
NODE_ENV=production
```

## Testing Strategy

### Unit Tests
```javascript
describe('EthosService', () => {
  it('should fetch user score', async () => {
    const score = await ethosService.fetchScore({ twitter: 'username' });
    expect(score).toBeGreaterThan(0);
  });
  
  it('should validate requirements', async () => {
    const valid = await ethosService.validateRequirements('userId', 1600);
    expect(valid).toBe(true);
  });
});
```

### Integration Tests
```javascript
describe('Order API', () => {
  it('should create order', async () => {
    const response = await request(app)
      .post('/api/orders')
      .send(orderData)
      .expect(201);
      
    expect(response.body.order.id).toBeDefined();
  });
});
```

### E2E Tests
```javascript
// Cypress/Playwright
describe('Trading Flow', () => {
  it('completes full trade cycle', () => {
    cy.login();
    cy.createOrder({ type: 'sell', amount: 1000 });
    cy.fulfillOrder();
    cy.acceptRequest();
    cy.completeChat();
    cy.verifyAgreement();
  });
});
```

---

This architecture is designed to be scalable, secure, and maintainable while providing a seamless user experience powered by trustless reputation.
