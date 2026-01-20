# Deployment Guide - Ethos P2P Trading Platform

Complete guide to deploy your Ethos P2P platform to production.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Frontend Deployment](#frontend-deployment)
3. [Backend Deployment](#backend-deployment)
4. [Database Setup](#database-setup)
5. [Domain & SSL](#domain--ssl)
6. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Prerequisites

### Required Services
- [ ] **GitHub Account** (for version control and GitHub Pages)
- [ ] **Ethos API Key** (from https://ethos.network)
- [ ] **PostgreSQL Database** (Heroku, Railway, Supabase, or self-hosted)
- [ ] **Node.js hosting** (Heroku, Railway, DigitalOcean, AWS, etc.)
- [ ] **Domain name** (optional but recommended)

### Developer Tools
```bash
# Install Node.js (v18+)
node --version

# Install PostgreSQL client
psql --version

# Install Git
git --version
```

---

## Frontend Deployment

### Option 1: GitHub Pages (Easiest)

**Step 1: Create GitHub Repository**
```bash
# Initialize git repository
cd ethos-p2p-platform
git init
git add .
git commit -m "Initial commit"

# Create repo on GitHub and push
git remote add origin https://github.com/yourusername/ethos-p2p.git
git branch -M main
git push -u origin main
```

**Step 2: Enable GitHub Pages**
1. Go to repository Settings
2. Navigate to Pages section
3. Source: Deploy from branch
4. Branch: main
5. Folder: / (root)
6. Save

**Step 3: Access Your Site**
- URL: `https://yourusername.github.io/ethos-p2p/`
- Usually live within 1-2 minutes

**Update Backend URL** (in app.jsx):
```javascript
const API_URL = 'https://your-backend-url.com/api';
```

---

### Option 2: Vercel (Recommended for Production)

**Step 1: Install Vercel CLI**
```bash
npm install -g vercel
```

**Step 2: Deploy**
```bash
vercel --prod
```

**Step 3: Configure**
- Follow prompts
- Set project name
- Set build command: none (static site)
- Set output directory: .
- Deploy!

**Custom Domain:**
```bash
vercel domains add yourdomain.com
```

---

### Option 3: Netlify

**Step 1: Install Netlify CLI**
```bash
npm install -g netlify-cli
```

**Step 2: Deploy**
```bash
netlify deploy --prod
```

**Step 3: Configure**
- Drag and drop or link GitHub repo
- Build command: none
- Publish directory: .
- Deploy!

---

## Backend Deployment

### Option 1: Railway (Recommended for Beginners)

**Step 1: Create Railway Account**
- Sign up at https://railway.app

**Step 2: Create New Project**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Link to project
railway link
```

**Step 3: Add PostgreSQL**
- In Railway dashboard
- Click "New" → "Database" → "PostgreSQL"
- Database automatically provisioned

**Step 4: Deploy Backend**
```bash
# Add environment variables in Railway dashboard
# Copy from .env.example

# Deploy
railway up
```

**Step 5: Get URLs**
- Backend URL: `https://your-app.railway.app`
- Database URL: Automatically set in environment

---

### Option 2: Heroku

**Step 1: Install Heroku CLI**
```bash
# Install CLI
npm install -g heroku

# Login
heroku login
```

**Step 2: Create App**
```bash
cd backend
heroku create ethos-p2p-backend

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini
```

**Step 3: Configure Environment**
```bash
# Set environment variables
heroku config:set ETHOS_API_KEY=your_key
heroku config:set JWT_SECRET=your_secret
heroku config:set NODE_ENV=production

# Database URL is auto-set
```

**Step 4: Create Procfile**
```bash
echo "web: node server.js" > Procfile
```

**Step 5: Deploy**
```bash
git init
git add .
git commit -m "Initial backend"
heroku git:remote -a ethos-p2p-backend
git push heroku main
```

**Step 6: Run Database Setup**
```bash
heroku pg:psql < database_schema.sql
```

---

### Option 3: DigitalOcean App Platform

**Step 1: Create Account**
- Sign up at https://digitalocean.com

**Step 2: Create App**
1. Apps → Create App
2. Connect GitHub repository
3. Select backend folder

**Step 3: Configure**
```yaml
name: ethos-p2p-backend
services:
  - name: api
    github:
      repo: yourusername/ethos-p2p
      branch: main
      deploy_on_push: true
    source_dir: /backend
    environment_slug: node-js
    instance_size_slug: basic-xxs
    run_command: node server.js
    http_port: 3000
    
databases:
  - name: db
    engine: PG
    version: "14"
```

**Step 4: Add Environment Variables**
- In App Platform dashboard
- Settings → Environment Variables
- Add all variables from .env.example

---

## Database Setup

### PostgreSQL Schema Deployment

**Option 1: Direct SQL Execution**
```bash
# Connect to database
psql $DATABASE_URL

# Run schema
\i database_schema.sql

# Verify tables
\dt
```

**Option 2: Using npm Script**
```bash
cd backend
npm run db:setup
```

**Option 3: GUI Tools**
- pgAdmin: Import database_schema.sql
- DBeaver: Execute SQL script
- TablePlus: Run SQL file

### Database Migrations (Future)

Create `/backend/migrations/` folder:
```bash
# Example migration file: 001_initial_schema.sql
# Then use migration tools like:
npm install -g db-migrate
npm install db-migrate-pg
```

---

## Domain & SSL

### Connect Custom Domain

**Step 1: Purchase Domain**
- Namecheap, GoDaddy, Google Domains, etc.

**Step 2: Configure DNS**

For Vercel/Netlify (Frontend):
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com (or netlify.app)

Type: A
Name: @
Value: [Provider's IP]
```

For Railway/Heroku (Backend):
```
Type: CNAME
Name: api
Value: your-app.railway.app
```

**Step 3: SSL Certificate**
- Vercel/Netlify: Automatic (Let's Encrypt)
- Railway/Heroku: Automatic
- DigitalOcean: Automatic

### Force HTTPS (Backend)

Add to server.js:
```javascript
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}
```

---

## Ethos API Integration

### Get API Key

1. Visit https://ethos.network
2. Sign up / Login
3. Navigate to Developer section
4. Generate API key
5. Add to environment variables

### Configure in Backend

```bash
# .env
ETHOS_API_KEY=your_actual_key_here
ETHOS_API_URL=https://api.ethos.network/v2
```

### Test Connection

```bash
curl -X POST https://your-backend.com/api/auth/connect/twitter \
  -H "Content-Type: application/json" \
  -d '{"username": "test_user", "userId": "123456"}'
```

---

## OAuth Setup

### Twitter OAuth

**Step 1: Create Twitter App**
1. Go to https://developer.twitter.com/en/portal/dashboard
2. Create new project
3. Create new app
4. Note Client ID and Secret

**Step 2: Configure Callback URLs**
```
Development: http://localhost:3000/api/auth/twitter/callback
Production: https://api.yourdomain.com/api/auth/twitter/callback
```

**Step 3: Add to Environment**
```bash
TWITTER_CLIENT_ID=your_client_id
TWITTER_CLIENT_SECRET=your_client_secret
```

### Discord OAuth

**Step 1: Create Discord App**
1. Go to https://discord.com/developers/applications
2. New Application
3. OAuth2 → Add Redirect

**Step 2: Configure**
```
Redirect URI: https://api.yourdomain.com/api/auth/discord/callback
Scopes: identify, email
```

**Step 3: Add to Environment**
```bash
DISCORD_CLIENT_ID=your_client_id
DISCORD_CLIENT_SECRET=your_client_secret
```

---

## Monitoring & Maintenance

### Health Checks

**Uptime Monitoring:**
- UptimeRobot (free): https://uptimerobot.com
- Pingdom
- StatusCake

Monitor endpoints:
- `https://your-backend.com/health`
- `https://your-frontend.com`

### Error Tracking

**Sentry Setup:**
```bash
npm install @sentry/node

# In server.js
const Sentry = require('@sentry/node');
Sentry.init({ dsn: process.env.SENTRY_DSN });
```

### Logging

**Winston Logger:**
```bash
npm install winston

# Configure in server.js
const winston = require('winston');
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

### Performance Monitoring

**Database Queries:**
```sql
-- Slow query log
ALTER SYSTEM SET log_min_duration_statement = 1000;
SELECT pg_reload_conf();
```

**API Response Times:**
```javascript
// Middleware in server.js
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${duration}ms`);
  });
  next();
});
```

### Backups

**Database Backups:**
```bash
# Daily backup script
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Restore
psql $DATABASE_URL < backup_20240120.sql
```

**Automated Backups:**
- Railway: Automatic backups
- Heroku: `heroku pg:backups:capture`
- Supabase: Point-in-time recovery

### Security

**Rate Limiting:**
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

**Helmet for Security Headers:**
```javascript
const helmet = require('helmet');
app.use(helmet());
```

**Environment Variables:**
- Never commit .env files
- Use secrets management (Railway Secrets, Heroku Config Vars)
- Rotate JWT secrets periodically

---

## Production Checklist

### Pre-Launch
- [ ] All environment variables set
- [ ] Database schema deployed
- [ ] Ethos API key working
- [ ] OAuth configured and tested
- [ ] SSL certificates active
- [ ] Error tracking configured
- [ ] Backup system in place
- [ ] Rate limiting enabled
- [ ] CORS properly configured

### Launch
- [ ] Deploy backend
- [ ] Deploy frontend
- [ ] Run smoke tests
- [ ] Test all user flows
- [ ] Monitor error logs
- [ ] Check performance metrics

### Post-Launch
- [ ] Set up monitoring alerts
- [ ] Configure automated backups
- [ ] Document incident response
- [ ] Plan for scaling
- [ ] Collect user feedback

---

## Troubleshooting

### Common Issues

**CORS Errors:**
```javascript
// Add to server.js
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS.split(','),
  credentials: true
}));
```

**Database Connection:**
```bash
# Test connection
psql $DATABASE_URL -c "SELECT NOW();"
```

**Ethos API Errors:**
- Check API key validity
- Verify rate limits
- Check network access

**OAuth Failures:**
- Verify callback URLs
- Check client credentials
- Ensure proper scopes

---

## Scaling Strategies

### Horizontal Scaling
- Multiple backend instances
- Load balancer (Nginx, AWS ALB)
- Database read replicas

### Caching
```javascript
const Redis = require('redis');
const redis = Redis.createClient({ url: process.env.REDIS_URL });

// Cache Ethos scores
async function getCachedScore(userId) {
  const cached = await redis.get(`ethos:${userId}`);
  if (cached) return JSON.parse(cached);
  
  const score = await EthosService.fetchScore(userId);
  await redis.setex(`ethos:${userId}`, 3600, JSON.stringify(score));
  return score;
}
```

### Database Optimization
- Add indexes on frequently queried fields
- Use connection pooling
- Implement query caching
- Consider read replicas

---

## Support

For issues or questions:
- GitHub Issues: https://github.com/yourusername/ethos-p2p/issues
- Documentation: https://github.com/yourusername/ethos-p2p/wiki
- Email: support@yourdomain.com

---

**Happy Deploying! 🚀**
