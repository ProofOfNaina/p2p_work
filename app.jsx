const { useState, useEffect, createContext, useContext } = React;

// ==================== CONSTANTS ====================
const REGIONS = ['Nigeria', 'India', 'Pakistan', 'Vietnam'];
const CURRENCIES = ['USD', 'NGN', 'INR', 'PKR', 'VND', 'EUR', 'GBP'];
const PAYMENT_METHODS = ['Bank Transfer', 'Mobile Money', 'Cash', 'UPI', 'PayPal', 'Crypto'];

const ETHOS_TIERS = {
  BASIC: { score: 1400, maxTrade: 500, maxDeals: 2 },
  SILVER: { score: 1600, maxTrade: 1000, maxDeals: 3 },
  GOLD: { score: 1800, maxTrade: 5000, maxDeals: 5 },
  PLATINUM: { score: 2000, maxTrade: 10000, maxDeals: 10 }
};

// ==================== CONTEXT ====================
const AppContext = createContext();

const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

// ==================== MOCK DATA & API ====================
const mockUsers = {
  'user1': {
    id: 'user1',
    twitter: { username: 'alice_trader', userId: '123456' },
    discord: { username: 'alice#1234' },
    ethosScore: 1850,
    completedDeals: 24,
    activeDeals: 2
  }
};

const mockOrders = [
  {
    id: 'order1',
    type: 'sell',
    creator: 'user1',
    asset: 'BTC',
    amount: 0.5,
    price: 45000,
    region: 'Nigeria',
    currency: 'USD',
    paymentMethod: 'Bank Transfer',
    minEthos: 1600,
    maxPerTrade: 1000,
    status: 'open',
    createdAt: new Date().toISOString()
  }
];

// Mock API functions
const EthosAPI = {
  async fetchScore(identifiers) {
    // Mock implementation - replace with real API call
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          score: Math.floor(Math.random() * 1000) + 1400,
          verified: true
        });
      }, 1000);
    });
  }
};

// ==================== STYLES ====================
const styles = `
  :root {
    --neon-green: #00ffa3;
    --dark-bg: #0a0a0a;
    --card-bg: #111111;
    --border: #1a1a1a;
    --text-dim: #888;
    --gradient: linear-gradient(135deg, #00ffa3 0%, #00cc82 100%);
  }

  .app {
    min-height: 100vh;
    background: var(--dark-bg);
    position: relative;
    overflow-x: hidden;
  }

  .app::before {
    content: '';
    position: fixed;
    top: -50%;
    right: -50%;
    width: 100%;
    height: 100%;
    background: radial-gradient(circle, rgba(0,255,163,0.03) 0%, transparent 70%);
    pointer-events: none;
    animation: pulse 8s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 0.5; transform: scale(1); }
    50% { opacity: 1; transform: scale(1.1); }
  }

  /* Header */
  .header {
    position: sticky;
    top: 0;
    z-index: 100;
    background: rgba(10, 10, 10, 0.8);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
    padding: 1.5rem 2rem;
  }

  .header-content {
    max-width: 1400px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .logo {
    font-size: 1.8rem;
    font-weight: 800;
    background: var(--gradient);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    letter-spacing: -0.02em;
  }

  .menu-btn {
    background: none;
    border: none;
    color: #fff;
    font-size: 1.5rem;
    cursor: pointer;
    padding: 0.5rem;
    transition: transform 0.2s;
  }

  .menu-btn:hover {
    transform: scale(1.1);
  }

  /* Hero Section */
  .hero {
    max-width: 1400px;
    margin: 0 auto;
    padding: 6rem 2rem 4rem;
    text-align: center;
  }

  .hero-title {
    font-size: 4rem;
    font-weight: 800;
    line-height: 1.1;
    margin-bottom: 1.5rem;
    letter-spacing: -0.03em;
  }

  .hero-title .highlight {
    background: var(--gradient);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .hero-subtitle {
    font-size: 1.3rem;
    color: var(--text-dim);
    max-width: 600px;
    margin: 0 auto 3rem;
    font-family: 'DM Mono', monospace;
  }

  /* Social Connect */
  .social-connect {
    max-width: 600px;
    margin: 0 auto;
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 2.5rem;
  }

  .social-title {
    font-size: 1.5rem;
    margin-bottom: 1rem;
  }

  .social-subtitle {
    color: var(--text-dim);
    margin-bottom: 2rem;
    font-family: 'DM Mono', monospace;
    font-size: 0.9rem;
  }

  .social-options {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .social-btn {
    background: var(--card-bg);
    border: 1px solid var(--border);
    color: #fff;
    padding: 1.2rem 1.5rem;
    border-radius: 12px;
    cursor: pointer;
    font-size: 1rem;
    font-family: 'Syne', sans-serif;
    font-weight: 600;
    transition: all 0.3s;
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .social-btn:hover {
    border-color: var(--neon-green);
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 255, 163, 0.1);
  }

  .social-btn.connected {
    border-color: var(--neon-green);
    background: rgba(0, 255, 163, 0.05);
  }

  .social-icon {
    width: 24px;
    height: 24px;
  }

  .btn-primary {
    background: var(--gradient);
    border: none;
    color: #000;
    padding: 1.2rem 2rem;
    border-radius: 12px;
    cursor: pointer;
    font-size: 1.1rem;
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    transition: all 0.3s;
    margin-top: 1.5rem;
    width: 100%;
  }

  .btn-primary:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 255, 163, 0.3);
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Profile Display */
  .profile-display {
    background: var(--card-bg);
    border: 1px solid var(--neon-green);
    border-radius: 16px;
    padding: 2rem;
    margin: 2rem auto;
    max-width: 600px;
  }

  .ethos-score {
    text-align: center;
    margin-bottom: 2rem;
  }

  .score-value {
    font-size: 4rem;
    font-weight: 800;
    background: var(--gradient);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .score-label {
    font-family: 'DM Mono', monospace;
    color: var(--text-dim);
    margin-top: 0.5rem;
  }

  .connected-accounts {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-top: 2rem;
  }

  .account-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: rgba(0, 255, 163, 0.05);
    border-radius: 8px;
    font-family: 'DM Mono', monospace;
  }

  /* Trading Page */
  .trading-page {
    max-width: 1400px;
    margin: 0 auto;
    padding: 2rem;
  }

  .page-header {
    margin-bottom: 3rem;
  }

  .page-title {
    font-size: 3rem;
    font-weight: 800;
    margin-bottom: 1rem;
  }

  .tabs {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .tab {
    background: var(--card-bg);
    border: 1px solid var(--border);
    color: #fff;
    padding: 1rem 2rem;
    border-radius: 12px;
    cursor: pointer;
    font-size: 1rem;
    font-family: 'Syne', sans-serif;
    font-weight: 600;
    transition: all 0.3s;
  }

  .tab.active {
    border-color: var(--neon-green);
    background: rgba(0, 255, 163, 0.1);
  }

  /* Order Creation */
  .order-form {
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 2.5rem;
    margin-bottom: 3rem;
  }

  .form-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
    margin-bottom: 1.5rem;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .form-label {
    font-size: 0.9rem;
    color: var(--text-dim);
    font-family: 'DM Mono', monospace;
  }

  .form-input, .form-select {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid var(--border);
    color: #fff;
    padding: 0.9rem 1.2rem;
    border-radius: 8px;
    font-size: 1rem;
    font-family: 'Syne', sans-serif;
    transition: all 0.3s;
  }

  .form-input:focus, .form-select:focus {
    outline: none;
    border-color: var(--neon-green);
    background: rgba(0, 255, 163, 0.05);
  }

  .form-select option {
    background: var(--card-bg);
    color: #fff;
  }

  .form-textarea {
    min-height: 100px;
    resize: vertical;
    font-family: 'DM Mono', monospace;
  }

  /* Order Cards */
  .orders-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 1.5rem;
  }

  .order-card {
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 1.8rem;
    transition: all 0.3s;
    position: relative;
    overflow: hidden;
  }

  .order-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: var(--gradient);
    opacity: 0;
    transition: opacity 0.3s;
  }

  .order-card:hover {
    border-color: var(--neon-green);
    transform: translateY(-4px);
    box-shadow: 0 12px 30px rgba(0, 255, 163, 0.1);
  }

  .order-card:hover::before {
    opacity: 1;
  }

  .order-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1.5rem;
  }

  .order-type {
    padding: 0.4rem 1rem;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 700;
    text-transform: uppercase;
    font-family: 'DM Mono', monospace;
  }

  .order-type.buy {
    background: rgba(0, 255, 163, 0.15);
    color: var(--neon-green);
  }

  .order-type.sell {
    background: rgba(255, 100, 100, 0.15);
    color: #ff6464;
  }

  .creator-info {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .creator-avatar {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: var(--gradient);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    color: #000;
  }

  .creator-details h4 {
    font-size: 1.1rem;
    margin-bottom: 0.2rem;
  }

  .creator-ethos {
    font-size: 0.85rem;
    color: var(--neon-green);
    font-family: 'DM Mono', monospace;
  }

  .order-details {
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
    padding: 1.2rem 0;
    margin-bottom: 1.2rem;
  }

  .detail-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.8rem;
    font-family: 'DM Mono', monospace;
    font-size: 0.9rem;
  }

  .detail-label {
    color: var(--text-dim);
  }

  .detail-value {
    font-weight: 600;
  }

  .btn-secondary {
    background: none;
    border: 1px solid var(--border);
    color: #fff;
    padding: 0.9rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.95rem;
    font-family: 'Syne', sans-serif;
    font-weight: 600;
    transition: all 0.3s;
    width: 100%;
  }

  .btn-secondary:hover {
    border-color: var(--neon-green);
    background: rgba(0, 255, 163, 0.05);
  }

  /* Modal */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.85);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 2rem;
    animation: fadeIn 0.3s;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .modal {
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 2.5rem;
    max-width: 600px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    animation: slideUp 0.3s;
  }

  @keyframes slideUp {
    from { transform: translateY(30px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
  }

  .modal-title {
    font-size: 1.8rem;
    font-weight: 800;
  }

  .close-btn {
    background: none;
    border: none;
    color: var(--text-dim);
    font-size: 1.8rem;
    cursor: pointer;
    padding: 0;
    line-height: 1;
    transition: color 0.3s;
  }

  .close-btn:hover {
    color: #fff;
  }

  /* Chat */
  .chat-container {
    display: flex;
    flex-direction: column;
    height: 600px;
  }

  .chat-header {
    background: rgba(0, 255, 163, 0.05);
    padding: 1.5rem;
    border-radius: 12px;
    margin-bottom: 1rem;
  }

  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 1rem;
    background: rgba(255, 255, 255, 0.02);
    border-radius: 12px;
    margin-bottom: 1rem;
  }

  .message {
    margin-bottom: 1rem;
    padding: 1rem;
    border-radius: 12px;
    font-family: 'DM Mono', monospace;
    font-size: 0.9rem;
  }

  .message.sent {
    background: rgba(0, 255, 163, 0.1);
    margin-left: 20%;
  }

  .message.received {
    background: rgba(255, 255, 255, 0.05);
    margin-right: 20%;
  }

  .chat-input-container {
    display: flex;
    gap: 0.5rem;
  }

  .chat-input {
    flex: 1;
  }

  .btn-icon {
    padding: 0.9rem 1.2rem;
  }

  /* Deal Agreement Card */
  .deal-card {
    background: linear-gradient(135deg, rgba(0, 255, 163, 0.1) 0%, rgba(0, 204, 130, 0.1) 100%);
    border: 2px solid var(--neon-green);
    border-radius: 16px;
    padding: 2rem;
  }

  .deal-header {
    text-align: center;
    margin-bottom: 2rem;
  }

  .deal-id {
    font-family: 'DM Mono', monospace;
    color: var(--neon-green);
    font-size: 0.9rem;
    margin-bottom: 0.5rem;
  }

  .deal-status {
    display: inline-block;
    padding: 0.5rem 1.5rem;
    background: var(--gradient);
    color: #000;
    border-radius: 20px;
    font-weight: 700;
    font-size: 0.9rem;
  }

  .deal-parties {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    margin-bottom: 2rem;
  }

  .party {
    text-align: center;
  }

  .party-avatar {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--gradient);
    margin: 0 auto 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    font-weight: 800;
    color: #000;
  }

  /* Responsive */
  @media (max-width: 768px) {
    .hero-title {
      font-size: 2.5rem;
    }

    .orders-grid {
      grid-template-columns: 1fr;
    }

    .deal-parties {
      grid-template-columns: 1fr;
      gap: 1rem;
    }
  }

  /* Animations */
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  .animate-float {
    animation: float 3s ease-in-out infinite;
  }
`;

// ==================== COMPONENTS ====================

function Header({ onMenuClick, user }) {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">ETHOS P2P</div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {user && (
            <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.9rem', color: 'var(--neon-green)' }}>
              Score: {user.ethosScore}
            </div>
          )}
          <button className="menu-btn" onClick={onMenuClick}>
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}

function SocialConnect({ onConnect, connections, onContinue }) {
  const [loading, setLoading] = useState(false);

  const handleConnect = async (platform) => {
    setLoading(true);
    // Simulate connection
    setTimeout(() => {
      onConnect(platform);
      setLoading(false);
    }, 1000);
  };

  const hasConnection = connections.twitter || connections.discord;

  return (
    <div className="hero">
      <h1 className="hero-title">
        Trade with <span className="highlight">Trust</span>,<br/>
        Not Collateral
      </h1>
      <p className="hero-subtitle">
        Connect your social identity to unlock P2P trading powered by Ethos reputation scores
      </p>

      <div className="social-connect">
        <h3 className="social-title">Connect Your Identity</h3>
        <p className="social-subtitle">Connect at least one account to continue</p>

        <div className="social-options">
          <button
            className={`social-btn ${connections.twitter ? 'connected' : ''}`}
            onClick={() => !connections.twitter && handleConnect('twitter')}
            disabled={loading}
          >
            <span className="social-icon">𝕏</span>
            <span>{connections.twitter || 'Connect Twitter'}</span>
            {connections.twitter && <span style={{ marginLeft: 'auto', color: 'var(--neon-green)' }}>✓</span>}
          </button>

          <button
            className={`social-btn ${connections.discord ? 'connected' : ''}`}
            onClick={() => !connections.discord && handleConnect('discord')}
            disabled={loading}
          >
            <span className="social-icon">🎮</span>
            <span>{connections.discord || 'Connect Discord'}</span>
            {connections.discord && <span style={{ marginLeft: 'auto', color: 'var(--neon-green)' }}>✓</span>}
          </button>
        </div>

        <button
          className="btn-primary"
          onClick={onContinue}
          disabled={!hasConnection || loading}
        >
          {loading ? 'Connecting...' : 'Continue to Trading'}
        </button>
      </div>
    </div>
  );
}

function ProfileDisplay({ user }) {
  return (
    <div className="profile-display animate-float">
      <div className="ethos-score">
        <div className="score-value">{user.ethosScore}</div>
        <div className="score-label">ETHOS SCORE</div>
      </div>

      <div className="connected-accounts">
        {user.twitter && (
          <div className="account-item">
            <span>𝕏</span>
            <span>@{user.twitter.username}</span>
          </div>
        )}
        {user.discord && (
          <div className="account-item">
            <span>🎮</span>
            <span>{user.discord.username}</span>
          </div>
        )}
      </div>

      <div style={{ marginTop: '1.5rem', textAlign: 'center', fontFamily: 'DM Mono, monospace', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
        <div>Completed Deals: {user.completedDeals}</div>
        <div>Active Deals: {user.activeDeals}</div>
      </div>
    </div>
  );
}

function OrderForm({ onSubmit, user }) {
  const [formData, setFormData] = useState({
    type: 'buy',
    asset: '',
    amount: '',
    price: '',
    region: '',
    currency: 'USD',
    paymentMethod: '',
    notes: '',
    minEthos: ETHOS_TIERS.BASIC.score,
    maxPerTrade: 500
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      type: 'buy',
      asset: '',
      amount: '',
      price: '',
      region: '',
      currency: 'USD',
      paymentMethod: '',
      notes: '',
      minEthos: ETHOS_TIERS.BASIC.score,
      maxPerTrade: 500
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <form className="order-form" onSubmit={handleSubmit}>
      <h3 style={{ marginBottom: '2rem', fontSize: '1.5rem' }}>Create New Order</h3>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Order Type</label>
          <select
            className="form-select"
            name="type"
            value={formData.type}
            onChange={handleChange}
            required
          >
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Asset</label>
          <input
            className="form-input"
            name="asset"
            value={formData.asset}
            onChange={handleChange}
            placeholder="e.g., BTC, ETH, USDT"
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Amount</label>
          <input
            className="form-input"
            name="amount"
            type="number"
            step="0.0001"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Price per Unit</label>
          <input
            className="form-input"
            name="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            placeholder="0.00"
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Region</label>
          <select
            className="form-select"
            name="region"
            value={formData.region}
            onChange={handleChange}
            required
          >
            <option value="">Select Region</option>
            {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Currency</label>
          <select
            className="form-select"
            name="currency"
            value={formData.currency}
            onChange={handleChange}
            required
          >
            {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Payment Method</label>
          <select
            className="form-select"
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleChange}
          >
            <option value="">Select Method</option>
            {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Min Ethos Required</label>
          <select
            className="form-select"
            name="minEthos"
            value={formData.minEthos}
            onChange={handleChange}
          >
            <option value={ETHOS_TIERS.BASIC.score}>{ETHOS_TIERS.BASIC.score}+ (Basic)</option>
            <option value={ETHOS_TIERS.SILVER.score}>{ETHOS_TIERS.SILVER.score}+ (Silver)</option>
            <option value={ETHOS_TIERS.GOLD.score}>{ETHOS_TIERS.GOLD.score}+ (Gold)</option>
            <option value={ETHOS_TIERS.PLATINUM.score}>{ETHOS_TIERS.PLATINUM.score}+ (Platinum)</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Max Trade Amount</label>
          <input
            className="form-input"
            name="maxPerTrade"
            type="number"
            value={formData.maxPerTrade}
            onChange={handleChange}
            placeholder="Max $ per trade"
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Additional Notes</label>
        <textarea
          className="form-input form-textarea"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Any specific requirements or instructions..."
        />
      </div>

      <button type="submit" className="btn-primary">Create Order</button>
    </form>
  );
}

function OrderCard({ order, user, onRequest }) {
  const creator = mockUsers[order.creator] || user;
  const canFulfill = user.ethosScore >= order.minEthos;

  return (
    <div className="order-card">
      <div className="order-header">
        <span className={`order-type ${order.type}`}>{order.type}</span>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
          {new Date(order.createdAt).toLocaleDateString()}
        </span>
      </div>

      <div className="creator-info">
        <div className="creator-avatar">
          {creator.twitter?.username?.[0]?.toUpperCase() || 'U'}
        </div>
        <div className="creator-details">
          <h4>@{creator.twitter?.username || 'Unknown'}</h4>
          <div className="creator-ethos">Ethos: {creator.ethosScore}</div>
        </div>
      </div>

      <div className="order-details">
        <div className="detail-row">
          <span className="detail-label">Asset:</span>
          <span className="detail-value">{order.amount} {order.asset}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Price:</span>
          <span className="detail-value">{order.currency} {order.price.toLocaleString()}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Total:</span>
          <span className="detail-value">{order.currency} {(order.amount * order.price).toLocaleString()}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Region:</span>
          <span className="detail-value">{order.region}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Payment:</span>
          <span className="detail-value">{order.paymentMethod || 'Any'}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Min Ethos:</span>
          <span className="detail-value">{order.minEthos}+</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Max/Trade:</span>
          <span className="detail-value">${order.maxPerTrade.toLocaleString()}</span>
        </div>
      </div>

      {order.notes && (
        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '1rem', fontFamily: 'DM Mono, monospace' }}>
          {order.notes}
        </p>
      )}

      {canFulfill ? (
        <button className="btn-secondary" onClick={() => onRequest(order)}>
          Request to Fulfill
        </button>
      ) : (
        <button className="btn-secondary" disabled style={{ opacity: 0.5 }}>
          Ethos Too Low ({user.ethosScore}/{order.minEthos})
        </button>
      )}
    </div>
  );
}

function RequestModal({ order, user, onAccept, onDeny, onClose }) {
  const creator = mockUsers[order.creator] || user;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Fulfillment Request</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>Requester Details</h4>
          <div className="creator-info">
            <div className="creator-avatar">
              {user.twitter?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="creator-details">
              <h4>@{user.twitter?.username || 'Unknown'}</h4>
              <div className="creator-ethos">Ethos Score: {user.ethosScore}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginTop: '0.3rem' }}>
                Completed Deals: {user.completedDeals}
              </div>
            </div>
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>Order Summary</h4>
          <div className="detail-row">
            <span className="detail-label">Amount:</span>
            <span className="detail-value">{order.amount} {order.asset}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Total:</span>
            <span className="detail-value">{order.currency} {(order.amount * order.price).toLocaleString()}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn-secondary" onClick={onDeny} style={{ background: 'rgba(255, 100, 100, 0.1)', borderColor: '#ff6464' }}>
            Deny Request
          </button>
          <button className="btn-primary" onClick={onAccept}>
            Accept & Start Chat
          </button>
        </div>
      </div>
    </div>
  );
}

function ChatModal({ order, user, onComplete, onClose }) {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'system', text: 'Chat opened. Please discuss payment and delivery details.' }
  ]);
  const [input, setInput] = useState('');
  const [markedDone, setMarkedDone] = useState({ user: false, creator: false });

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages([...messages, { id: messages.length + 1, sender: 'user', text: input }]);
    setInput('');

    // Simulate response
    setTimeout(() => {
      setMessages(prev => [...prev, { id: prev.length + 1, sender: 'creator', text: 'Received. Processing...' }]);
    }, 1000);
  };

  const handleMarkDone = () => {
    const newMarked = { ...markedDone, user: true };
    setMarkedDone(newMarked);
    
    if (newMarked.user && newMarked.creator) {
      onComplete();
    } else {
      setMessages([...messages, { id: messages.length + 1, sender: 'system', text: 'You marked this deal as complete. Waiting for the other party...' }]);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
        <div className="modal-header">
          <h3 className="modal-title">Deal Chat</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="chat-container">
          <div className="chat-header">
            <div className="detail-row">
              <span className="detail-label">Order:</span>
              <span className="detail-value">{order.amount} {order.asset}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Total:</span>
              <span className="detail-value">{order.currency} {(order.amount * order.price).toLocaleString()}</span>
            </div>
          </div>

          <div className="chat-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`message ${msg.sender === 'user' ? 'sent' : msg.sender === 'system' ? 'system' : 'received'}`}>
                {msg.text}
              </div>
            ))}
          </div>

          <div className="chat-input-container">
            <input
              className="form-input chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type a message..."
            />
            <button className="btn-secondary btn-icon" onClick={sendMessage}>
              ➤
            </button>
          </div>
        </div>

        <button
          className="btn-primary"
          onClick={handleMarkDone}
          disabled={markedDone.user}
          style={{ marginTop: '1rem' }}
        >
          {markedDone.user ? 'Waiting for other party...' : 'Mark as Done'}
        </button>
      </div>
    </div>
  );
}

function DealAgreementModal({ deal, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Deal Completed</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="deal-card">
          <div className="deal-header">
            <div className="deal-id">Deal ID: {deal.id}</div>
            <div className="deal-status">COMPLETED</div>
          </div>

          <div className="deal-parties">
            <div className="party">
              <div className="party-avatar">{deal.party1.username[0].toUpperCase()}</div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.9rem' }}>
                @{deal.party1.username}
              </div>
              <div style={{ color: 'var(--neon-green)', fontSize: '0.85rem', marginTop: '0.3rem' }}>
                Ethos: {deal.party1.ethosScore}
              </div>
            </div>

            <div className="party">
              <div className="party-avatar">{deal.party2.username[0].toUpperCase()}</div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.9rem' }}>
                @{deal.party2.username}
              </div>
              <div style={{ color: 'var(--neon-green)', fontSize: '0.85rem', marginTop: '0.3rem' }}>
                Ethos: {deal.party2.ethosScore}
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
            <div className="detail-row">
              <span className="detail-label">Asset:</span>
              <span className="detail-value">{deal.amount} {deal.asset}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Total Value:</span>
              <span className="detail-value">{deal.currency} {deal.totalValue.toLocaleString()}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Region:</span>
              <span className="detail-value">{deal.region}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Completed:</span>
              <span className="detail-value">{new Date(deal.completedAt).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-dim)', fontFamily: 'DM Mono, monospace', fontSize: '0.85rem' }}>
          This agreement is permanently stored and can be used as proof in case of disputes.
        </p>

        <button className="btn-primary" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

function TradingPage({ user }) {
  const [activeTab, setActiveTab] = useState('browse');
  const [orders, setOrders] = useState(mockOrders);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [showDealModal, setShowDealModal] = useState(false);
  const [completedDeal, setCompletedDeal] = useState(null);

  const handleCreateOrder = (orderData) => {
    const newOrder = {
      id: `order${orders.length + 1}`,
      ...orderData,
      creator: user.id,
      status: 'open',
      createdAt: new Date().toISOString()
    };
    setOrders([newOrder, ...orders]);
    setActiveTab('browse');
  };

  const handleRequest = (order) => {
    setSelectedOrder(order);
    setShowRequestModal(true);
  };

  const handleAccept = () => {
    setShowRequestModal(false);
    setShowChatModal(true);
  };

  const handleDeny = () => {
    setShowRequestModal(false);
    setSelectedOrder(null);
  };

  const handleComplete = () => {
    const deal = {
      id: `deal${Date.now()}`,
      party1: { username: user.twitter.username, ethosScore: user.ethosScore },
      party2: { username: mockUsers[selectedOrder.creator].twitter.username, ethosScore: mockUsers[selectedOrder.creator].ethosScore },
      amount: selectedOrder.amount,
      asset: selectedOrder.asset,
      currency: selectedOrder.currency,
      totalValue: selectedOrder.amount * selectedOrder.price,
      region: selectedOrder.region,
      completedAt: new Date().toISOString()
    };

    setCompletedDeal(deal);
    setShowChatModal(false);
    setShowDealModal(true);
  };

  return (
    <div className="trading-page">
      <div className="page-header">
        <h2 className="page-title">P2P Trading</h2>
        <ProfileDisplay user={user} />
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'browse' ? 'active' : ''}`}
          onClick={() => setActiveTab('browse')}
        >
          Browse Orders
        </button>
        <button
          className={`tab ${activeTab === 'create' ? 'active' : ''}`}
          onClick={() => setActiveTab('create')}
        >
          Create Order
        </button>
      </div>

      {activeTab === 'create' && (
        <OrderForm onSubmit={handleCreateOrder} user={user} />
      )}

      {activeTab === 'browse' && (
        <>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.3rem' }}>
            Available Orders ({orders.length})
          </h3>
          <div className="orders-grid">
            {orders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                user={user}
                onRequest={handleRequest}
              />
            ))}
          </div>
        </>
      )}

      {showRequestModal && (
        <RequestModal
          order={selectedOrder}
          user={user}
          onAccept={handleAccept}
          onDeny={handleDeny}
          onClose={() => setShowRequestModal(false)}
        />
      )}

      {showChatModal && (
        <ChatModal
          order={selectedOrder}
          user={user}
          onComplete={handleComplete}
          onClose={() => setShowChatModal(false)}
        />
      )}

      {showDealModal && (
        <DealAgreementModal
          deal={completedDeal}
          onClose={() => {
            setShowDealModal(false);
            setSelectedOrder(null);
            setCompletedDeal(null);
          }}
        />
      )}
    </div>
  );
}

// ==================== MAIN APP ====================
function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [connections, setConnections] = useState({
    twitter: null,
    discord: null
  });

  const handleConnect = async (platform) => {
    // Simulate OAuth flow
    const mockData = {
      twitter: { username: 'your_username', userId: '123456789' },
      discord: { username: 'yourname#1234' }
    };

    setConnections({ ...connections, [platform]: mockData[platform].username });
  };

  const handleContinue = async () => {
    // Fetch Ethos score
    const score = await EthosAPI.fetchScore({ twitter: connections.twitter });
    
    setUser({
      id: 'current_user',
      twitter: { username: connections.twitter?.replace('@', ''), userId: '123456789' },
      discord: connections.discord ? { username: connections.discord } : null,
      ethosScore: score.score,
      completedDeals: 0,
      activeDeals: 0
    });

    setCurrentPage('trading');
  };

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <Header onMenuClick={() => setCurrentPage('landing')} user={user} />
        
        {currentPage === 'landing' && !user && (
          <SocialConnect
            onConnect={handleConnect}
            connections={connections}
            onContinue={handleContinue}
          />
        )}

        {currentPage === 'trading' && user && (
          <TradingPage user={user} />
        )}
      </div>
    </>
  );
}

// ==================== RENDER ====================
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
