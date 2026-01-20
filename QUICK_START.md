# Quick Start Guide - 5 Minutes to Running

Get the Ethos P2P platform running locally in 5 minutes.

## Prerequisites Check

```bash
# Check Node.js (need v18+)
node --version

# Check PostgreSQL (need v12+)
psql --version

# Check npm
npm --version
```

If any are missing, install them first:
- Node.js: https://nodejs.org
- PostgreSQL: https://www.postgresql.org/download/

---

## Option 1: Frontend Only (No Backend)

Perfect for testing the UI and flow.

### Step 1: Open in Browser

```bash
# Navigate to project folder
cd ethos-p2p-platform

# Open index.html
# On Mac:
open index.html

# On Linux:
xdg-open index.html

# On Windows:
start index.html

# OR use a local server:
python -m http.server 8000
# Then visit: http://localhost:8000
```

### Step 2: Test the Platform

1. Click "Connect Twitter" or "Connect Discord"
   - Currently uses mock data
   - You'll get a random Ethos score (1400-2500)

2. Click "Continue to Trading"
   - Browse existing orders
   - Create new orders
   - Request to fulfill orders

3. Test the full flow:
   - Accept a request
   - Chat with the other party
   - Mark as done
   - View Deal Agreement Card

**Note**: This uses mock data. No backend required!

---

## Option 2: Full Stack (Frontend + Backend)

Run the complete platform with real database.

### Step 1: Setup Database (2 minutes)

```bash
# Create database
createdb ethos_p2p

# Or with psql:
psql -c "CREATE DATABASE ethos_p2p;"

# Run schema
cd backend
psql ethos_p2p < database_schema.sql
```

### Step 2: Install Backend Dependencies (1 minute)

```bash
cd backend
npm install
```

### Step 3: Configure Environment (30 seconds)

```bash
# Copy example file
cp .env.example .env

# Edit .env and set:
# - DATABASE_URL (if not default)
# - JWT_SECRET (generate random string)
# - ETHOS_API_KEY (get from ethos.network)
```

Minimum required .env:
```
DATABASE_URL=postgresql://localhost:5432/ethos_p2p
JWT_SECRET=your-random-secret-here
ETHOS_API_KEY=your-ethos-key-or-leave-blank-for-mock
```

### Step 4: Start Backend (30 seconds)

```bash
npm start

# Or with auto-reload:
npm run dev
```

You should see:
```
╔═══════════════════════════════════════════════════════╗
║   Ethos P2P Trading Platform Backend                 ║
║   Server running on port 3000                        ║
╚═══════════════════════════════════════════════════════╝
```

### Step 5: Update Frontend (30 seconds)

Edit `app.jsx`, find the API_URL and change from mock to real:

```javascript
// Change this:
const mockAPI = true;

// To this:
const mockAPI = false;
const API_URL = 'http://localhost:3000/api';
```

### Step 6: Start Frontend (30 seconds)

```bash
# In main project folder (not backend)
cd ..

# Start local server
python -m http.server 8000

# Visit:
# http://localhost:8000
```

### Step 7: Test Everything! (2 minutes)

1. **Connect Social Account**
   - Click "Connect Twitter"
   - Enter a username
   - Backend will fetch real Ethos score (or mock if no API key)

2. **Create Order**
   - Click "Create Order"
   - Fill in all fields
   - Submit
   - Should appear in order grid

3. **Request Fulfillment**
   - Find an order
   - Click "Request to Fulfill"
   - Accept the request
   - Chat should open

4. **Complete Deal**
   - Send messages in chat
   - Both users mark as done
   - Deal Agreement Card appears

---

## Troubleshooting

### Database Connection Error

```bash
# Check PostgreSQL is running
psql -c "SELECT 1;"

# If not running:
# Mac:
brew services start postgresql

# Linux:
sudo systemctl start postgresql

# Windows:
# Start from Services panel
```

### Port Already in Use

```bash
# Backend (port 3000)
lsof -ti:3000 | xargs kill

# Frontend (port 8000)
lsof -ti:8000 | xargs kill

# Or use different ports:
PORT=3001 npm start  # Backend
python -m http.server 8001  # Frontend
```

### CORS Errors

In `backend/server.js`:
```javascript
app.use(cors({
  origin: 'http://localhost:8000',
  credentials: true
}));
```

### Ethos API Not Working

Mock data will be used automatically if:
- No API key provided
- API call fails
- Rate limit exceeded

To get real Ethos data:
1. Sign up at https://ethos.network
2. Get API key from developer section
3. Add to `.env`: `ETHOS_API_KEY=your_key`

---

## Next Steps

### Production Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for:
- GitHub Pages setup
- Heroku deployment
- Railway deployment
- Custom domain configuration
- SSL setup

### Customization

See [ARCHITECTURE.md](ARCHITECTURE.md) for:
- Adding new features
- Database schema changes
- API endpoint creation
- Frontend component structure

### User Flows

See [USER_FLOWS.md](USER_FLOWS.md) for:
- Detailed user journeys
- UX decision rationale
- Edge case handling
- Accessibility considerations

---

## Common Commands Reference

### Database
```bash
# Create database
createdb ethos_p2p

# Run schema
psql ethos_p2p < backend/database_schema.sql

# Reset database
psql ethos_p2p -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
psql ethos_p2p < backend/database_schema.sql

# Connect to database
psql ethos_p2p

# Backup
pg_dump ethos_p2p > backup.sql

# Restore
psql ethos_p2p < backup.sql
```

### Backend
```bash
cd backend

# Install dependencies
npm install

# Start server
npm start

# Development mode (auto-reload)
npm run dev

# Run tests
npm test

# Setup database
npm run db:setup

# Reset database
npm run db:reset
```

### Frontend
```bash
# Simple server
python -m http.server 8000

# Node.js server
npx http-server -p 8000

# With live reload
npx live-server
```

---

## File Structure Overview

```
ethos-p2p-platform/
├── index.html              # Main entry point - OPEN THIS FIRST
├── app.jsx                 # React application - ALL FRONTEND CODE
├── README.md              # Project overview
├── ARCHITECTURE.md        # Technical documentation
├── USER_FLOWS.md          # UX documentation  
├── DEPLOYMENT.md          # Production deployment guide
├── QUICK_START.md         # This file
└── backend/               # Backend API
    ├── server.js          # Express server - START THIS FOR API
    ├── database_schema.sql # PostgreSQL schema
    ├── package.json       # Dependencies
    └── .env.example       # Environment variables template
```

---

## Development Workflow

### Making Changes

1. **Frontend changes**: Edit `app.jsx`
2. **Backend changes**: Edit `backend/server.js`
3. **Database changes**: Create new migration in `database_schema.sql`

### Testing Changes

1. **Frontend**: Refresh browser
2. **Backend**: Restart server (`Ctrl+C`, then `npm start`)
3. **Database**: Run new SQL commands

### Git Workflow

```bash
# Save your work
git add .
git commit -m "Description of changes"

# Push to GitHub
git push origin main

# Create a feature branch
git checkout -b new-feature
# Make changes
git commit -m "Add new feature"
git push origin new-feature
# Create Pull Request on GitHub
```

---

## Getting Help

### Documentation
- [README.md](README.md) - Overview and features
- [ARCHITECTURE.md](ARCHITECTURE.md) - Technical deep dive
- [USER_FLOWS.md](USER_FLOWS.md) - User experience design
- [DEPLOYMENT.md](DEPLOYMENT.md) - Production setup

### Common Issues
1. **Can't see changes**: Clear browser cache, hard refresh (Ctrl+Shift+R)
2. **Database errors**: Check PostgreSQL is running
3. **API errors**: Check backend server is running on correct port
4. **CORS errors**: Verify backend CORS settings match frontend URL

### Community
- GitHub Issues: Report bugs
- GitHub Discussions: Ask questions
- Pull Requests: Contribute code

---

## Success Checklist

After setup, you should be able to:

- [ ] Open index.html in browser
- [ ] Connect a social account (mock or real)
- [ ] See Ethos score displayed
- [ ] Access Trading Page
- [ ] Create a new order
- [ ] See order in grid
- [ ] Request to fulfill an order
- [ ] Accept a request
- [ ] Send chat messages
- [ ] Mark deal as done
- [ ] View Deal Agreement Card

If all checked ✅ - You're ready to go! 🎉

---

**Need help? Create an issue on GitHub!**
