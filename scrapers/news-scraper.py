"""
News Scraper Module for StockMind AI
Scrapes financial news from major Indian news sources
"""

import logging
import time
import requests
from datetime import datetime
from typing import List, Dict, Optional
from bs4 import BeautifulSoup

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Rate limiting: 1 request per second
RATE_LIMIT_DELAY = 1.0
_last_request_time = 0.0


def _rate_limit():
    """Apply rate limiting between requests."""
    global _last_request_time
    elapsed = time.time() - _last_request_time
    if elapsed < RATE_LIMIT_DELAY:
        time.sleep(RATE_LIMIT_DELAY - elapsed)
    _last_request_time = time.time()


def _fetch_page(url: str, headers: Optional[Dict] = None) -> Optional[BeautifulSoup]:
    """
    Fetch a webpage and return parsed BeautifulSoup object.

    Args:
        url: The URL to fetch
        headers: Optional custom headers

    Returns:
        BeautifulSoup object or None on failure
    """
    default_headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
    }
    if headers:
        default_headers.update(headers)

    try:
        _rate_limit()
        response = requests.get(url, headers=default_headers, timeout=30)
        response.raise_for_status()
        return BeautifulSoup(response.content, 'lxml')
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to fetch {url}: {e}")
        return None


def _parse_economic_times_articles(soup: BeautifulSoup) -> List[Dict]:
    """Parse articles from Economic Times page."""
    articles = []
    try:
        # Economic Times uses various selectors - common pattern
        cards = soup.select('div.story-card') or soup.select('article') or soup.select('div.tuple')

        for card in cards[:10]:  # Limit to 10 articles
            try:
                title_elem = card.select_one('h3 a, h2 a, a.headline')
                url_elem = card.select_one('h3 a, h2 a, a.headline')
                summary_elem = card.select_one('p, div.summary, div.excerpt')

                title = title_elem.get_text(strip=True) if title_elem else None
                url = url_elem.get('href', '') if url_elem else ''
                content = summary_elem.get_text(strip=True) if summary_elem else ''

                if title and url:
                    if not url.startswith('http'):
                        url = 'https://economictimes.indiatimes.com' + url
                    articles.append({
                        'title': title,
                        'url': url,
                        'content': content,
                        'source': 'Economic Times',
                        'published_at': datetime.now().isoformat()
                    })
            except Exception as e:
                logger.debug(f"Failed to parse Economic Times article: {e}")
                continue
    except Exception as e:
        logger.error(f"Error parsing Economic Times: {e}")

    return articles


def _parse_business_standard_articles(soup: BeautifulSoup) -> List[Dict]:
    """Parse articles from Business Standard page."""
    articles = []
    try:
        cards = soup.select('div.story-card, article, div.listing-article')

        for card in cards[:10]:
            try:
                title_elem = card.select_one('h3 a, h2 a, a.title, a.headline')
                url_elem = card.select_one('h3 a, h2 a, a.title, a.headline')
                summary_elem = card.select_one('p, div.excerpt, div.summary')

                title = title_elem.get_text(strip=True) if title_elem else None
                url = url_elem.get('href', '') if url_elem else ''
                content = summary_elem.get_text(strip=True) if summary_elem else ''

                if title and url:
                    if not url.startswith('http'):
                        url = 'https://www.business-standard.com' + url
                    articles.append({
                        'title': title,
                        'url': url,
                        'content': content,
                        'source': 'Business Standard',
                        'published_at': datetime.now().isoformat()
                    })
            except Exception as e:
                logger.debug(f"Failed to parse Business Standard article: {e}")
                continue
    except Exception as e:
        logger.error(f"Error parsing Business Standard: {e}")

    return articles


def _parse_moneycontrol_articles(soup: BeautifulSoup) -> List[Dict]:
    """Parse articles from Moneycontrol page."""
    articles = []
    try:
        cards = soup.select('div.news_item, article, div.story-card, li.newslist')

        for card in cards[:10]:
            try:
                title_elem = card.select_one('h2 a, h3 a, a.title, span.news-title')
                url_elem = card.select_one('h2 a, h3 a, a.title')
                summary_elem = card.select_one('p, div.excerpt, div.news-desc')

                title = title_elem.get_text(strip=True) if title_elem else None
                url = url_elem.get('href', '') if url_elem else ''
                content = summary_elem.get_text(strip=True) if summary_elem else ''

                if title and url:
                    if not url.startswith('http'):
                        url = 'https://www.moneycontrol.com' + url
                    articles.append({
                        'title': title,
                        'url': url,
                        'content': content,
                        'source': 'Moneycontrol',
                        'published_at': datetime.now().isoformat()
                    })
            except Exception as e:
                logger.debug(f"Failed to parse Moneycontrol article: {e}")
                continue
    except Exception as e:
        logger.error(f"Error parsing Moneycontrol: {e}")

    return articles


def _parse_livemint_articles(soup: BeautifulSoup) -> List[Dict]:
    """Parse articles from LiveMint page."""
    articles = []
    try:
        cards = soup.select('div.card, article, div.story-card, div.ind-news')

        for card in cards[:10]:
            try:
                title_elem = card.select_one('h2 a, h3 a, a.title, span.hdng')
                url_elem = card.select_one('h2 a, h3 a, a.title')
                summary_elem = card.select_one('p, div.excerpt, div.summary, span.story-desc')

                title = title_elem.get_text(strip=True) if title_elem else None
                url = url_elem.get('href', '') if url_elem else ''
                content = summary_elem.get_text(strip=True) if summary_elem else ''

                if title and url:
                    if not url.startswith('http'):
                        url = 'https://www.livemint.com' + url
                    articles.append({
                        'title': title,
                        'url': url,
                        'content': content,
                        'source': 'LiveMint',
                        'published_at': datetime.now().isoformat()
                    })
            except Exception as e:
                logger.debug(f"Failed to parse LiveMint article: {e}")
                continue
    except Exception as e:
        logger.error(f"Error parsing LiveMint: {e}")

    return articles


def scrape_economic_times() -> List[Dict]:
    """Scrape latest news from Economic Times."""
    logger.info("Scraping Economic Times...")
    url = "https://economictimes.indiatimes.com/markets"
    soup = _fetch_page(url)
    if soup:
        return _parse_economic_times_articles(soup)
    return []


def scrape_business_standard() -> List[Dict]:
    """Scrape latest news from Business Standard."""
    logger.info("Scraping Business Standard...")
    url = "https://www.business-standard.com/markets"
    soup = _fetch_page(url)
    if soup:
        return _parse_business_standard_articles(soup)
    return []


def scrape_moneycontrol() -> List[Dict]:
    """Scrape latest news from Moneycontrol."""
    logger.info("Scraping Moneycontrol...")
    url = "https://www.moneycontrol.com/news/business/markets/"
    soup = _fetch_page(url)
    if soup:
        return _parse_moneycontrol_articles(soup)
    return []


def scrape_livemint() -> List[Dict]:
    """Scrape latest news from LiveMint."""
    logger.info("Scraping LiveMint...")
    url = "https://www.livemint.com/markets"
    soup = _fetch_page(url)
    if soup:
        return _parse_livemint_articles(soup)
    return []


def scrape_all_sources() -> List[Dict]:
    """
    Scrape news from all supported sources.

    Returns:
        List of article dictionaries with: title, url, content, source, published_at
    """
    logger.info("Scraping all news sources...")
    all_articles = []

    sources = [
        scrape_economic_times,
        scrape_business_standard,
        scrape_moneycontrol,
        scrape_livemint
    ]

    for scraper in sources:
        try:
            articles = scraper()
            all_articles.extend(articles)
            logger.info(f"Scraped {len(articles)} articles from {scraper.__name__}")
        except Exception as e:
            logger.error(f"Error scraping {scraper.__name__}: {e}")

    logger.info(f"Total articles scraped: {len(all_articles)}")
    return all_articles


if __name__ == "__main__":
    # Test the scrapers
    print("Testing news scrapers...")
    articles = scrape_all_sources()
    print(f"Total articles: {len(articles)}")
    for article in articles[:3]:
        print(f"\nTitle: {article['title']}")
        print(f"Source: {article['source']}")
        print(f"URL: {article['url']}")