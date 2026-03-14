"""
StockMind AI Scrapers Package
Provides modules for scraping financial news and stock data
"""

from .news_scraper import (
    scrape_economic_times,
    scrape_business_standard,
    scrape_moneycontrol,
    scrape_livemint,
    scrape_all_sources
)

from .stock_data import (
    get_price,
    get_history,
    get_quote,
    clear_cache,
    get_cache_stats
)

__all__ = [
    # News scraper
    'scrape_economic_times',
    'scrape_business_standard',
    'scrape_moneycontrol',
    'scrape_livemint',
    'scrape_all_sources',
    # Stock data
    'get_price',
    'get_history',
    'get_quote',
    'clear_cache',
    'get_cache_stats',
]

__version__ = '1.0.0'