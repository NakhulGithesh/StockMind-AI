import { useState, useEffect } from 'react';
import axios from 'axios';

interface Alert {
  id: number;
  symbol: string;
  type: string;
  target: number;
  current: number;
  is_active: boolean;
}

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    async function fetchAlerts() {
      try {
        const res = await axios.get('/api/alerts');
        setAlerts(res.data);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    fetchAlerts();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-slate-400">Loading alerts...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Price Alerts</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : '+ Create Alert'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Create New Alert</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Symbol (e.g., RELIANCE)"
              className="p-3 bg-slate-800 border border-slate-700 rounded-lg"
            />
            <select className="p-3 bg-slate-800 border border-slate-700 rounded-lg">
              <option value="price">Price</option>
              <option value="sentiment">Sentiment</option>
            </select>
            <input
              type="number"
              placeholder="Target Value"
              className="p-3 bg-slate-800 border border-slate-700 rounded-lg"
            />
            <button className="btn-primary">Create</button>
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Active Alerts</h2>
        {alerts.length === 0 ? (
          <p className="text-slate-400">No alerts set</p>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert.id} className="flex justify-between items-center p-4 bg-slate-800 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="font-semibold text-lg">{alert.symbol}</div>
                  <span className="px-2 py-1 bg-slate-700 rounded text-sm capitalize">{alert.type}</span>
                  <span className={`px-2 py-1 rounded text-sm ${alert.is_active ? 'bg-green-900 text-green-400' : 'bg-slate-700 text-slate-400'}`}>
                    {alert.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="text-slate-400 text-sm">Target</div>
                    <div className="font-semibold">{alert.type === 'price' ? `₹${alert.target}` : alert.target}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400 text-sm">Current</div>
                    <div className="font-semibold">{alert.type === 'price' ? `₹${alert.current.toFixed(2)}` : alert.current.toFixed(2)}</div>
                  </div>
                  <button className="text-red-400 hover:text-red-300">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}