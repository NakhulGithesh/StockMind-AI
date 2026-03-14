"""
Stock Data Scraper Module for StockMind AI
Provides stock data fetching using yfinance for Indian stocks (NSE)
"""

import logging
from datetime import datetime, timedelta
from typing import Optional, Dict, List
import yfinance as yf

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# In-memory cache for stock data
_cache: Dict[str, Dict] = {}
_CACHE_TTL = 300  # Cache TTL in seconds (5 minutes)


def _get_cache_key(symbol: str, interval: str = "1d") -> str:
    """Generate cache key for stock data."""
    return f"{symbol}:{interval}"


def _is_cache_valid(cache_entry: Dict) -> bool:
    """Check if cache entry is still valid."""
    if not cache_entry:
        return False
    age = (datetime.now() - cache_entry['timestamp']).total_seconds()
    return age < _CACHE_TTL


def get_price(symbol: str) -> Optional[Dict]:
    """
    Get current/recent price for a stock.

    Args:
        symbol: Stock symbol (NSE format, e.g., 'RELIANCE', 'INFY')

    Returns:
        Dictionary with price data or None on failure
    """
    cache_key = _get_cache_key(symbol, "price")
    if cache_key in _cache and _is_cache_valid(_cache[cache_key]):
        logger.debug(f"Returning cached price for {symbol}")
        return _cache[cache_key]['data']

    try:
        # Append .NS for NSE stocks
        ticker = f"{symbol}.NS" if not symbol.endswith('.NS') else symbol
        stock = yf.Ticker(ticker)

        # Get fast info
        info = stock.fast_info
        if not info:
            logger.warning(f"No data available for {symbol}")
            return None

        price_data = {
            'symbol': symbol,
            'last_price': float(info.last_price) if info.last_price else None,
            'open': float(info.open) if info.open else None,
            'high': float(info.day_high) if info.day_high else None,
            'low': float(info.day_low) if info.day_low else None,
            'volume': int(info.last_volume) if info.last_volume else 0,
            'previous_close': float(info.previous_close) if info.previous_close else None,
            'currency': 'INR',
            'exchange': 'NSE',
            'timestamp': datetime.now().isoformat()
        }

        # Cache the result
        _cache[cache_key] = {
            'data': price_data,
            'timestamp': datetime.now()
        }
        logger.info(f"Fetched price for {symbol}: {price_data.get('last_price')}")
        return price_data

    except Exception as e:
        logger.error(f"Failed to get price for {symbol}: {e}")
        return None


def get_history(
    symbol: str,
    period: str = "1mo",
    interval: str = "1d"
) -> Optional[List[Dict]]:
    """
    Get historical stock data.

    Args:
        symbol: Stock symbol (NSE format, e.g., 'RELIANCE')
        period: Period to fetch (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max)
        interval: Data interval (1m, 2m, 5m, 15m, 30m, 60m, 1d, 1wk, 1mo)

    Returns:
        List of dictionaries with OHLCV data or None on failure
    """
    cache_key = _get_cache_key(symbol, interval)
    # Also include period in cache key
    cache_key = f"{cache_key}:{period}"

    if cache_key in _cache and _is_cache_valid(_cache[cache_key]):
        logger.debug(f"Returning cached history for {symbol}")
        return _cache[cache_key]['data']

    try:
        # Append .NS for NSE stocks
        ticker = f"{symbol}.NS" if not symbol.endswith('.NS') else symbol
        stock = yf.Ticker(ticker)

        # Get historical data
        hist = stock.history(period=period, interval=interval)

        if hist.empty:
            logger.warning(f"No historical data available for {symbol}")
            return None

        # Convert to list of dictionaries
        history_data = []
        for idx, row in hist.iterrows():
            history_data.append({
                'symbol': symbol,
                'date': idx.isoformat() if isinstance(idx, datetime) else str(idx),
                'open': float(row['Open']),
                'high': float(row['High']),
                'low': float(row['Low']),
                'close': float(row['Close']),
                'volume': int(row['Volume']),
                ' Dividends': float(row.get('Dividends', 0)) if 'Dividends' in row else 0,
                'Stock Splits': float(row.get('Stock Splits', 0)) if 'Stock Splits' in row else 0,
            })

        # Cache the result
        _cache[cache_key] = {
            'data': history_data,
            'timestamp': datetime.now()
        }
        logger.info(f"Fetched {len(history_data)} records for {symbol}")
        return history_data

    except Exception as e:
        logger.error(f"Failed to get history for {symbol}: {e}")
        return None


def get_quote(symbol: str) -> Optional[Dict]:
    """
    Get comprehensive quote data for a stock.

    Args:
        symbol: Stock symbol (NSE format, e.g., 'RELIANCE')

    Returns:
        Dictionary with comprehensive quote data or None on failure
    """
    cache_key = _get_cache_key(symbol, "quote")
    if cache_key in _cache and _is_cache_valid(_cache[cache_key]):
        logger.debug(f"Returning cached quote for {symbol}")
        return _cache[cache_key]['data']

    try:
        # Append .NS for NSE stocks
        ticker = f"{symbol}.NS" if not symbol.endswith('.NS') else symbol
        stock = yf.Ticker(ticker)

        info = stock.info
        if not info:
            logger.warning(f"No quote data available for {symbol}")
            return None

        # Extract relevant fields
        quote_data = {
            'symbol': symbol,
            'name': info.get('longName') or info.get('shortName', symbol),
            'last_price': info.get('currentPrice'),
            'previous_close': info.get('previousClose'),
            'open': info.get('open'),
            'day_high': info.get('dayHigh'),
            'day_low': info.get('dayLow'),
            'volume': info.get('volume'),
            'avg_volume': info.get('averageVolume'),
            'market_cap': info.get('marketCap'),
            '52_week_high': info.get('fiftyTwoWeekHigh'),
            '52_week_low': info.get('fiftyTwoWeekLow'),
            'pe_ratio': info.get('trailingPE'),
            'eps': info.get('trailingEps'),
            'dividend_yield': info.get('dividendYield'),
            'beta': info.get('beta'),
            'sector': info.get('sector'),
            'industry': info.get('industry'),
            'exchange': 'NSE',
            'currency': 'INR',
            'timestamp': datetime.now().isoformat()
        }

        # Cache the result
        _cache[cache_key] = {
            'data': quote_data,
            'timestamp': datetime.now()
        }
        logger.info(f"Fetched quote for {symbol}")
        return quote_data

    except Exception as e:
        logger.error(f"Failed to get quote for {symbol}: {e}")
        return None


def clear_cache():
    """Clear the in-memory cache."""
    global _cache
    _cache = {}
    logger.info("Cache cleared")


def get_cache_stats() -> Dict:
    """Get cache statistics."""
    return {
        'size': len(_cache),
        'ttl': _CACHE_TTL,
        'entries': list(_cache.keys())
    }


if __name__ == "__main__":
    # Test the stock data functions
    print("Testing stock data scraper...")

    # Test get_price
    print("\n1. Testing get_price for RELIANCE...")
    price = get_price('RELIANCE')
    if price:
        print(f"   Last Price: ₹{price['last_price']}")
        print(f"   Volume: {price['volume']:,}")
    else:
        print("   Failed to fetch price")

    # Test get_history
    print("\n2. Testing get_history for INFY...")
    history = get_history('INFY', period='5d')
    if history:
        print(f"   Fetched {len(history)} records")
        if history:
            print(f"   Latest: {history[-1]['close']}")
    else:
        print("   Failed to fetch history")

    # Test get_quote
    print("\n3. Testing get_quote for TCS...")
    quote = get_quote('TCS')
    if quote:
        print(f"   Name: {quote['name']}")
        print(f"   Last Price: ₹{quote['last_price']}")
        print(f"   Sector: {quote['sector']}")
    else:
        print("   Failed to fetch quote")

    # Cache stats
    print(f"\nCache stats: {get_cache_stats()}")