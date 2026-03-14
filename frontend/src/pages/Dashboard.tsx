import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
}

interface Index {
  symbol: string;
  name: string;
  price: number;
  change: number;
  change_pct: number;
}

export default function Dashboard() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [indices, setIndices] = useState<Index[]>([]);
  const [gainers, setGainers] = useState<Stock[]>([]);
  const [losers, setLosers] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [stocksRes, indicesRes, moversRes] = await Promise.all([
          axios.get('/api/stocks'),
          axios.get('/api/indices'),
          axios.get('/api/market/movers')
        ]);
        setStocks(stocksRes.data);
        setIndices(indicesRes.data);
        setGainers(moversRes.data.gainers);
        setLosers(moversRes.data.losers);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-slate-400">Loading market data...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Market Dashboard</h1>

      {/* Market Indices */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {indices.map((idx) => (
          <div key={idx.symbol} className="card">
            <div className="text-slate-400 text-sm">{idx.name}</div>
            <div className="text-2xl font-bold mt-1">{idx.price.toLocaleString('en-IN')}</div>
            <div className={`text-sm mt-1 ${idx.change >= 0 ? 'positive' : 'negative'}`}>
              {idx.change >= 0 ? '+' : ''}{idx.change.toFixed(2)} ({idx.change_pct.toFixed(2)}%)
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gainers */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Top Gainers</h2>
          <div className="space-y-3">
            {gainers.map((stock) => (
              <Link key={stock.symbol} to={`/stock/${stock.symbol}`} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition">
                <div>
                  <div className="font-semibold">{stock.symbol}</div>
                  <div className="text-slate-400 text-sm">{stock.name}</div>
                </div>
                <div className="text-right">
                  <div>₹{stock.price.toLocaleString('en-IN')}</div>
                  <div className="positive">+{stock.change.toFixed(2)}%</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Losers */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Top Losers</h2>
          <div className="space-y-3">
            {losers.map((stock) => (
              <Link key={stock.symbol} to={`/stock/${stock.symbol}`} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition">
                <div>
                  <div className="font-semibold">{stock.symbol}</div>
                  <div className="text-slate-400 text-sm">{stock.name}</div>
                </div>
                <div className="text-right">
                  <div>₹{stock.price.toLocaleString('en-IN')}</div>
                  <div className="negative">{stock.change.toFixed(2)}%</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* All Stocks */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">All Stocks</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stocks.map((stock) => (
            <Link key={stock.symbol} to={`/stock/${stock.symbol}`} className="p-4 bg-slate-800 rounded-lg hover:bg-slate-700 transition border border-slate-700">
              <div className="font-semibold text-lg">{stock.symbol}</div>
              <div className="text-slate-400 text-sm truncate">{stock.name}</div>
              <div className="flex justify-between items-center mt-2">
                <div className="font-bold">₹{stock.price.toLocaleString('en-IN')}</div>
                <div className={stock.change >= 0 ? 'positive text-sm' : 'negative text-sm'}>
                  {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}