# StockMind AI

AI-powered Indian stock market prediction platform.

## Quick Start

```bash
# Start all services
docker-compose up -d

# Or run individually
cd backend && npm run dev
cd frontend && npm run dev
cd ml-ai/api && uvicorn main:app
```

## Project Structure

- `/backend` - Express API server
- `/frontend` - React frontend
- `/ml-ai` - ML models and inference
- `/scrapers` - News scrapers

## Tech Stack

- Backend: Node.js, Express, PostgreSQL, Redis
- Frontend: React, Vite, TailwindCSS, Chart.js
- ML: Python, TensorFlow, FastAPI
- Data: yfinance, NSE/BSE APIs