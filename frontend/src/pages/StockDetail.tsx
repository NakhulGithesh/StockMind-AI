import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  prediction?: {
    next_day: number;
    confidence: number;
    trend: string;
  };
  sentiment?: {
    score: number;
    articles: number;
  };
}

interface HistoryPoint {
  date: string;
  close: number;
}

interface NewsItem {
  id: number;
  title: string;
  source: string;
  sentiment: number;
}

export default function StockDetail() {
  const { symbol } = useParams<{ symbol: string }>();
  const [stock, setStock] = useState<StockData | null>(null);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!symbol) return;
      try {
        const [stockRes, historyRes, newsRes] = await Promise.all([
          axios.get(`/api/stocks/${symbol}`),
          axios.get(`/api/stocks/${symbol}/history?period=1mo`),
          axios.get(`/api/news/${symbol}`)
        ]);
        setStock(stockRes.data);
        setHistory(historyRes.data);
        setNews(newsRes.data);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    }
    fetchData();
  }, [symbol]);

  if (loading) {
    return <div className="text-center py-20 text-slate-400">Loading stock data...</div>;
  }

  if (!stock) {
    return <div className="text-center py-20 text-slate-400">Stock not found</div>;
  }

  const chartData = {
    labels: history.map(h => h.date.slice(5)),
    datasets: [
      {
        label: 'Price',
        data: history.map(h => h.close),
        borderColor: '#2dd4bf',
        backgroundColor: 'rgba(45, 212, 191, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: '#334155' }, ticks: { color: '#94a3b8' } }
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/" className="text-teal-400 hover:underline">← Back to Dashboard</Link>

      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{stock.symbol}</h1>
          <p className="text-slate-400">{stock.name}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold">₹{stock.price.toLocaleString('en-IN')}</div>
          <div className={stock.change >= 0 ? 'positive' : 'negative'}>
            {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 card">
          <h2 className="text-xl font-semibold mb-4">Price History</h2>
          <Line data={chartData} options={chartOptions} />
        </div>

        {/* AI Prediction */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">AI Prediction</h2>
          {stock.prediction && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-800 rounded-lg">
                <div className="text-slate-400 text-sm">Next Day Target</div>
                <div className="text-2xl font-bold">₹{stock.prediction.next_day.toLocaleString('en-IN')}</div>
              </div>
              <div className="p-4 bg-slate-800 rounded-lg">
                <div className="text-slate-400 text-sm">Confidence</div>
                <div className="text-2xl font-bold">{(stock.prediction.confidence * 100).toFixed(0)}%</div>
              </div>
              <div className="p-4 bg-slate-800 rounded-lg">
                <div className="text-slate-400 text-sm">Trend</div>
                <div className={`text-2xl font-bold capitalize ${stock.prediction.trend === 'bullish' ? 'positive' : 'negative'}`}>
                  {stock.prediction.trend}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sentiment */}
        {stock.sentiment && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Market Sentiment</h2>
            <div className="space-y-4">
              <div className="p-4 bg-slate-800 rounded-lg">
                <div className="text-slate-400 text-sm">Sentiment Score</div>
                <div className="text-2xl font-bold">{stock.sentiment.score.toFixed(2)}</div>
                <div className={`text-sm ${stock.sentiment.score > 0 ? 'positive' : 'negative'}`}>
                  {stock.sentiment.score > 0.3 ? 'Positive' : stock.sentiment.score < -0.3 ? 'Negative' : 'Neutral'}
                </div>
              </div>
              <div className="text-slate-400 text-sm">Based on {stock.sentiment.articles} articles</div>
            </div>
          </div>
        )}

        {/* News */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Latest News</h2>
          <div className="space-y-3">
            {news.map((item) => (
              <div key={item.id} className="p-3 bg-slate-800 rounded-lg">
                <div className="font-medium">{item.title}</div>
                <div className="flex justify-between text-sm text-slate-400 mt-2">
                  <span>{item.source}</span>
                  <span className={item.sentiment > 0 ? 'positive' : item.sentiment < 0 ? 'negative' : ''}>
                    {item.sentiment > 0 ? 'Bullish' : item.sentiment < 0 ? 'Bearish' : 'Neutral'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}