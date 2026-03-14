import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import StockDetail from './pages/StockDetail';
import Alerts from './pages/Alerts';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-900">
        <nav className="bg-slate-800 border-b border-slate-700 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold">
              <span className="text-teal-400">Stock</span>
              <span className="text-white">Mind</span>
              <span className="text-slate-500 text-sm ml-2">AI</span>
            </Link>
            <div className="flex gap-6">
              <Link to="/" className="text-slate-300 hover:text-teal-400 transition">Dashboard</Link>
              <Link to="/portfolio" className="text-slate-300 hover:text-teal-400 transition">Portfolio</Link>
              <Link to="/alerts" className="text-slate-300 hover:text-teal-400 transition">Alerts</Link>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/stock/:symbol" element={<StockDetail />} />
            <Route path="/alerts" element={<Alerts />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;