import { Router } from 'express';
import { cacheGet, cacheSet } from '../config/redis.js';
import { pool } from '../config/database.js';

export const apiRouter = Router();

// Mock stock data for initial setup
const mockStocks = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', exchange: 'NSE', sector: 'Conglomerate', price: 2850.50, change: 1.25 },
  { symbol: 'TCS', name: 'Tata Consultancy Services', exchange: 'NSE', sector: 'IT', price: 3850.75, change: -0.45 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', exchange: 'NSE', sector: 'Banking', price: 1680.25, change: 0.85 },
  { symbol: 'INFY', name: 'Infosys Ltd', exchange: 'NSE', sector: 'IT', price: 1420.30, change: 0.32 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', exchange: 'NSE', sector: 'Banking', price: 920.15, change: -0.18 },
  { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE', sector: 'Banking', price: 585.40, change: 1.12 },
  { symbol: 'WIPRO', name: 'Wipro Ltd', exchange: 'NSE', sector: 'IT', price: 480.60, change: 0.56 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', exchange: 'NSE', sector: 'Telecom', price: 890.25, change: 0.78 },
];

const mockNews = [
  { id: 1, title: 'Reliance Industries announces new green energy initiative', source: 'Economic Times', sentiment: 0.75, published_at: new Date().toISOString() },
  { id: 2, title: 'TCS reports strong Q4 results, beats estimates', source: 'Business Standard', sentiment: 0.82, published_at: new Date().toISOString() },
  { id: 3, title: 'HDFC Bank faces regulatory scrutiny over loans', source: 'Moneycontrol', sentiment: -0.45, published_at: new Date().toISOString() },
];

// Get all stocks
apiRouter.get('/stocks', async (req, res) => {
  const cached = await cacheGet('stocks:all');
  if (cached) return res.json(cached);

  // Try to get from DB, fallback to mock
  try {
    const result = await pool.query('SELECT * FROM stocks LIMIT 50');
    if (result.rows.length > 0) {
      await cacheSet('stocks:all', result.rows, 300);
      return res.json(result.rows);
    }
  } catch (e) {
    // DB not ready yet
  }

  await cacheSet('stocks:all', mockStocks, 300);
  res.json(mockStocks);
});

// Get stock by symbol
apiRouter.get('/stocks/:symbol', async (req, res) => {
  const { symbol } = req.params;
  const stock = mockStocks.find(s => s.symbol === symbol.toUpperCase());
  if (!stock) return res.status(404).json({ error: 'Stock not found' });

  // Add mock prediction
  const prediction = {
    ...stock,
    prediction: {
      next_day: stock.price * (1 + (Math.random() - 0.5) * 0.02),
      confidence: 0.65 + Math.random() * 0.2,
      trend: Math.random() > 0.5 ? 'bullish' : 'bearish'
    },
    sentiment: {
      score: Math.random() * 2 - 1,
      articles: 15
    }
  };
  res.json(prediction);
});

// Get stock price history
apiRouter.get('/stocks/:symbol/history', async (req, res) => {
  const { symbol } = req.params;
  const { period = '1mo' } = req.query;

  // Generate mock history
  const history = [];
  const days = period === '1y' ? 365 : period === '1mo' ? 30 : period === '1wk' ? 7 : 1;
  let price = 2500;

  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    price = price * (1 + (Math.random() - 0.5) * 0.02);
    history.push({
      date: date.toISOString().split('T')[0],
      open: price * 0.99,
      high: price * 1.02,
      low: price * 0.98,
      close: price,
      volume: Math.floor(Math.random() * 10000000)
    });
  }
  res.json(history);
});

// Get market indices
apiRouter.get('/indices', (req, res) => {
  res.json([
    { symbol: 'NIFTY 50', name: 'Nifty 50', price: 21850.25, change: 0.85, change_pct: 0.39 },
    { symbol: 'SENSEX', name: 'BSE Sensex', price: 72850.50, change: 245.30, change_pct: 0.34 },
    { symbol: 'BANK NIFTY', name: 'Bank Nifty', price: 46520.75, change: -125.40, change_pct: -0.27 },
    { symbol: 'NIFTY IT', name: 'Nifty IT', price: 35850.20, change: 520.15, change_pct: 1.47 }
  ]);
});

// Get top gainers/losers
apiRouter.get('/market/movers', (req, res) => {
  res.json({
    gainers: mockStocks.sort((a, b) => b.change - a.change).slice(0, 5),
    losers: mockStocks.sort((a, b) => a.change - b.change).slice(0, 5)
  });
});

// Get news
apiRouter.get('/news', (req, res) => {
  res.json(mockNews);
});

// Get news for specific stock
apiRouter.get('/news/:symbol', (req, res) => {
  res.json(mockNews);
});

// Analyze sentiment
apiRouter.post('/analyze/sentiment', (req, res) => {
  const { text } = req.body;
  // Simple mock sentiment analysis
  const score = Math.random() * 2 - 1;
  res.json({
    score,
    label: score > 0.3 ? 'positive' : score < -0.3 ? 'negative' : 'neutral',
    confidence: 0.7 + Math.random() * 0.25
  });
});

// Get prediction
apiRouter.get('/predictions/:symbol', (req, res) => {
  const { symbol } = req.params;
  const basePrice = 2500;
  res.json({
    symbol,
    predictions: [
      { date: '2024-01-15', price: basePrice * 1.01, confidence: 0.75 },
      { date: '2024-01-22', price: basePrice * 1.02, confidence: 0.65 },
      { date: '2024-01-29', price: basePrice * 0.99, confidence: 0.55 }
    ],
    model_accuracy: 0.68,
    last_updated: new Date().toISOString()
  });
});

// Portfolio endpoints (mock)
apiRouter.get('/portfolio', (req, res) => {
  res.json({
    holdings: [
      { symbol: 'RELIANCE', quantity: 50, avg_price: 2750, current_price: 2850.50, pnl: 5025 },
      { symbol: 'TCS', quantity: 25, avg_price: 3700, current_price: 3850.75, pnl: 3768.75 },
      { symbol: 'HDFCBANK', quantity: 100, avg_price: 1600, current_price: 1680.25, pnl: 8025 }
    ],
    total_value: 168818.75,
    total_pnl: 16818.75,
    returns_pct: 11.07
  });
});

apiRouter.get('/alerts', (req, res) => {
  res.json([
    { id: 1, symbol: 'RELIANCE', type: 'price', target: 2900, current: 2850.50, is_active: true },
    { id: 2, symbol: 'TCS', type: 'sentiment', target: 0.8, current: 0.65, is_active: true }
  ]);
});

// Auth routes (mock)
apiRouter.post('/auth/register', (req, res) => {
  res.json({ message: 'User registered', user: { id: 1, email: req.body.email } });
});

apiRouter.post('/auth/login', (req, res) => {
  res.json({
    token: 'mock-jwt-token',
    refresh_token: 'mock-refresh-token',
    user: { id: 1, email: req.body.email, name: 'Demo User' }
  });
});