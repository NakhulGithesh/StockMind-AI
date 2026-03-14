import { useState, useEffect } from 'react';
import axios from 'axios';

interface Holding {
  symbol: string;
  quantity: number;
  avg_price: number;
  current_price: number;
  pnl: number;
}

interface Portfolio {
  holdings: Holding[];
  total_value: number;
  total_pnl: number;
  returns_pct: number;
}

export default function Portfolio() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPortfolio() {
      try {
        const res = await axios.get('/api/portfolio');
        setPortfolio(res.data);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    fetchPortfolio();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-slate-400">Loading portfolio...</div>;
  }

  if (!portfolio) {
    return <div className="text-center py-20 text-slate-400">No portfolio data</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Portfolio</h1>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-slate-400 text-sm">Total Value</div>
          <div className="text-3xl font-bold mt-1">₹{portfolio.total_value.toLocaleString('en-IN')}</div>
        </div>
        <div className="card">
          <div className="text-slate-400 text-sm">Total P&L</div>
          <div className={`text-3xl font-bold mt-1 ${portfolio.total_pnl >= 0 ? 'positive' : 'negative'}`}>
            {portfolio.total_pnl >= 0 ? '+' : ''}₹{portfolio.total_pnl.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="card">
          <div className="text-slate-400 text-sm">Returns</div>
          <div className={`text-3xl font-bold mt-1 ${portfolio.returns_pct >= 0 ? 'positive' : 'negative'}`}>
            {portfolio.returns_pct >= 0 ? '+' : ''}{portfolio.returns_pct.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Holdings</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-slate-400 text-left border-b border-slate-700">
                <th className="pb-3">Symbol</th>
                <th className="pb-3">Quantity</th>
                <th className="pb-3">Avg Price</th>
                <th className="pb-3">Current Price</th>
                <th className="pb-3">P&L</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.holdings.map((holding) => (
                <tr key={holding.symbol} className="border-b border-slate-800">
                  <td className="py-4 font-semibold">{holding.symbol}</td>
                  <td className="py-4">{holding.quantity}</td>
                  <td className="py-4">₹{holding.avg_price.toLocaleString('en-IN')}</td>
                  <td className="py-4">₹{holding.current_price.toLocaleString('en-IN')}</td>
                  <td className={`py-4 ${holding.pnl >= 0 ? 'positive' : 'negative'}`}>
                    {holding.pnl >= 0 ? '+' : ''}₹{holding.pnl.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}