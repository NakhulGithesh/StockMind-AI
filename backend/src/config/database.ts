// Database configuration
import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://stockmind:stockmind@localhost:5432/stockmind',
});

export async function initDatabase() {
  try {
    // Create tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        subscription VARCHAR(50) DEFAULT 'free',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS stocks (
        id SERIAL PRIMARY KEY,
        symbol VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        exchange VARCHAR(10) DEFAULT 'NSE',
        sector VARCHAR(100),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS prices (
        id SERIAL PRIMARY KEY,
        stock_id INTEGER REFERENCES stocks(id),
        open DECIMAL(12, 2),
        high DECIMAL(12, 2),
        low DECIMAL(12, 2),
        close DECIMAL(12, 2),
        volume BIGINT,
        date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS articles (
        id SERIAL PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        content TEXT,
        url VARCHAR(500) UNIQUE,
        source VARCHAR(100),
        published_at TIMESTAMP,
        sentiment_score DECIMAL(5, 4),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS articles_stocks (
        article_id INTEGER REFERENCES articles(id),
        stock_id INTEGER REFERENCES stocks(id),
        PRIMARY KEY (article_id, stock_id)
      );

      CREATE TABLE IF NOT EXISTS predictions (
        id SERIAL PRIMARY KEY,
        stock_id INTEGER REFERENCES stocks(id),
        predicted_price DECIMAL(12, 2),
        confidence DECIMAL(5, 4),
        prediction_type VARCHAR(20),
        predicted_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS portfolios (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        stock_id INTEGER REFERENCES stocks(id),
        quantity INTEGER NOT NULL,
        avg_price DECIMAL(12, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS alerts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        stock_id INTEGER REFERENCES stocks(id),
        alert_type VARCHAR(20),
        target_value DECIMAL(12, 2),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_prices_stock_date ON prices(stock_id, date);
      CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published_at);
    `);
    console.log('Database initialized');
  } catch (error) {
    console.error('Database init error:', error);
  }
}