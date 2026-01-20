# Ethos P2P Trading Platform

A trust-based peer-to-peer trading platform powered by Ethos reputation scores. Trade without collateral - your reputation is your bond.

## 🌟 Features

- **Social Identity Verification**: Connect Twitter and Discord accounts
- **Ethos Score Integration**: Real-time reputation scoring via Ethos API
- **Trust-Based Trading**: No collateral required - trade based on reputation
- **Tiered Access**: Higher Ethos scores unlock higher trade limits
- **Accept/Deny Flow**: Order creators have full control over fulfillment requests
- **Private Chat System**: Secure communication after deal acceptance
- **Deal Agreement Cards**: Permanent, immutable proof of completed transactions
- **Multi-Region Support**: Nigeria, India, Pakistan, Vietnam
- **Beautiful Web3 UI**: Dark theme with neon accents and smooth animations

## 🚀 Quick Start

### Option 1: Direct Browser (Simplest)

1. Download all project files
2. Open `index.html` in a modern browser
3. Start trading!

### Option 2: Local Development Server

```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx http-server -p 8000

# Then open http://localhost:8000
```

### Option 3: Deploy to GitHub Pages

1. Create a new GitHub repository
2. Upload all files to the repository
3. Go to Settings > Pages
4. Select "Deploy from a branch"
5. Choose "main" branch and "/" (root) folder
6. Your site will be live at `https://yourusername.github.io/repository-name`

## 📁 Project Structure

```
ethos-p2p-platform/
├── index.html              # Main HTML entry point
├── app.jsx                 # Complete React application
├── README.md              # This file
├── ARCHITECTURE.md        # Detailed system architecture
├── USER_FLOWS.md          # User journey documentation
└── backend/               # Backend API (optional)
    ├── server.js          # Express server
    ├── routes/            # API routes
    ├── models/            # Database models
    └── services/          # Business logic
```

## 🎨 User Experience

### 1. Onboarding
- Connect at least one social identity (Twitter or Discord)
- System fetches Ethos score automatically
- View your reputation score and tier

### 2. Creating Orders
- Choose Buy or Sell
- Specify asset, amount, and price
- Select region and currency
- Set minimum Ethos requirement for traders
- Define max trade amount per transaction

### 3. Fulfilling Orders
- Browse available orders
- System validates your Ethos score and limits
- Request to fulfill qualifying orders
- Wait for creator's decision

### 4. Deal Flow
- Order creator reviews your profile and Ethos score
- If accepted, private chat opens
- Discuss payment and delivery details
- Both parties mark deal as complete
- Deal Agreement Card is auto-generated

### 5. Reputation Building
- Each completed deal adds to your track record
- Deal Agreement Cards serve as proof
- Build trust through successful transactions

## 🔐 Ethos Score Tiers

| Tier | Min Score | Max Trade | Max Active Deals |
|------|-----------|-----------|------------------|
| Basic | 1400+ | $500 | 2 |
| Silver | 1600+ | $1,000 | 3 |
| Gold | 1800+ | $5,000 | 5 |
| Platinum | 2000+ | $10,000 | 10 |

## 🌍 Supported Regions

- 🇳🇬 Nigeria
- 🇮🇳 India
- 🇵🇰 Pakistan
- 🇻🇳 Vietnam

## 💰 Supported Currencies

USD, NGN, INR, PKR, VND, EUR, GBP

## 💳 Payment Methods

- Bank Transfer
- Mobile Money
- Cash
- UPI (India)
- PayPal
- Cryptocurrency

## 🔌 Ethos API Integration

The platform integrates with Ethos API v2:

```javascript
// Fetch user score
const response = await fetch(
  'https://developers.ethos.network/api-documentation/api-v2/score',
  {
    headers: {
      'Authorization': `Bearer ${ETHOS_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      identifier: {
        twitter: { username: 'username' }
        // or discord, wallet, etc.
      }
    })
  }
);
```

**Note**: Current implementation uses mock data. To connect to real Ethos API:
1. Get API key from https://ethos.network
2. Update `EthosAPI` object in `app.jsx`
3. Replace mock implementation with actual API calls

## 🎯 Safety Features

- **Ethos-based rate limits**: Prevent spam from low-reputation users
- **Order creation caps**: Based on reputation tier
- **Chat access control**: Only opens after mutual acceptance
- **Permanent deal records**: Immutable proof for disputes
- **Profile transparency**: Full visibility of reputation and history

## 🛠️ Customization

### Change Theme Colors

Edit CSS variables in `app.jsx`:

```css
:root {
  --neon-green: #00ffa3;    /* Primary accent */
  --dark-bg: #0a0a0a;       /* Background */
  --card-bg: #111111;       /* Card backgrounds */
  --border: #1a1a1a;        /* Borders */
  --text-dim: #888;         /* Secondary text */
}
```

### Add More Regions

Update the `REGIONS` constant in `app.jsx`:

```javascript
const REGIONS = ['Nigeria', 'India', 'Pakistan', 'Vietnam', 'Kenya', 'Brazil'];
```

### Modify Ethos Tiers

Adjust `ETHOS_TIERS` object:

```javascript
const ETHOS_TIERS = {
  BASIC: { score: 1400, maxTrade: 500, maxDeals: 2 },
  // Add custom tiers...
};
```

## 📱 Mobile Responsive

The platform is fully responsive and works on:
- Desktop browsers
- Tablets
- Mobile devices (iOS/Android)

## 🔮 Future Enhancements

- [ ] Multi-asset trading (BTC, ETH, USDT, etc.)
- [ ] Advanced filtering and search
- [ ] Real-time notifications
- [ ] Dispute resolution system
- [ ] Reputation decay mechanism
- [ ] Social feed of recent deals
- [ ] Trading analytics dashboard
- [ ] Escrow integration (optional)
- [ ] Multi-language support
- [ ] Dark/Light theme toggle

## 🤝 Contributing

This is an open-source project. Contributions are welcome!

## 📄 License

MIT License - feel free to use this for your own projects.

## 🆘 Support

For issues or questions:
1. Check existing GitHub issues
2. Create a new issue with details
3. Join our Discord community (coming soon)

## 🙏 Credits

- Built with React 18
- Styled with custom CSS
- Typography: Syne & DM Mono fonts
- Inspired by Ethos Network's trust protocol

---

**Built with ❤️ for a trustless future**
