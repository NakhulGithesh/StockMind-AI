"""
StockMind AI - ML/AI API Server
FastAPI-based API for sentiment analysis and stock price prediction
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
import random
import math

app = FastAPI(
    title="StockMind AI API",
    description="ML/AI endpoints for sentiment analysis and stock predictions",
    version="1.0.0"
)


# Request/Response Models
class SentimentRequest(BaseModel):
    text: str


class SentimentResponse(BaseModel):
    score: float
    label: str
    confidence: float


class PredictRequest(BaseModel):
    symbol: str


class PredictionResponse(BaseModel):
    symbol: str
    current_price: float
    next_day_price: float
    confidence: float
    trend: str
    timestamp: datetime


class PredictionHistoryItem(BaseModel):
    timestamp: datetime
    predicted_price: float
    actual_price: Optional[float]
    confidence: float
    trend: str


# In-memory storage for mock predictions (in production, use a database)
prediction_history: Dict[str, List[Dict[str, Any]]] = {}


@app.get("/health")
async def health_check() -> Dict[str, str]:
    """
    Health check endpoint
    """
    return {
        "status": "healthy",
        "service": "stockmind-ai",
        "timestamp": datetime.now().isoformat()
    }


@app.post("/sentiment", response_model=SentimentResponse)
async def analyze_sentiment(request: SentimentRequest) -> SentimentResponse:
    """
    Analyze sentiment of given text
    Returns a sentiment score, label, and confidence
    """
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    try:
        # Mock sentiment analysis - in production, use a trained model
        # This simulates loading a transformer model and getting predictions
        text_length = len(request.text)

        # Generate mock sentiment based on text characteristics
        # In production, this would use a BERT/RoBERTa model fine-tuned for financial sentiment
        base_score = math.sin(text_length * 0.1) * 0.5
        score = round(base_score, 4)

        # Determine label
        if score > 0.1:
            label = "positive"
        elif score < -0.1:
            label = "negative"
        else:
            label = "neutral"

        # Confidence based on how definitive the score is
        confidence = round(min(abs(score) + 0.5, 1.0), 4)

        return SentimentResponse(
            score=score,
            label=label,
            confidence=confidence
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Sentiment analysis failed: {str(e)}")


@app.post("/predict", response_model=PredictionResponse)
async def predict_stock(request: PredictRequest) -> PredictionResponse:
    """
    Predict next day stock price for given symbol
    Returns mock prediction with price, confidence, and trend
    """
    if not request.symbol or not request.symbol.strip():
        raise HTTPException(status_code=400, detail="Symbol cannot be empty")

    symbol = request.symbol.upper()

    try:
        # Mock price prediction - in production, use a trained time-series model
        # Base prices for common Indian stocks
        base_prices = {
            "RELIANCE": 2500.0,
            "TCS": 3500.0,
            "INFY": 1500.0,
            "HDFCBANK": 1600.0,
            "ICICIBANK": 900.0,
            "SBIN": 700.0,
            "WIPRO": 450.0,
            "HUL": 2800.0,
        }

        # Get base price or generate a random one
        current_price = base_prices.get(symbol, random.uniform(500, 3000))

        # Generate mock prediction with some variation
        change_percent = random.uniform(-0.05, 0.05)  # -5% to +5%
        next_day_price = round(current_price * (1 + change_percent), 2)

        # Determine trend
        if change_percent > 0.01:
            trend = "bullish"
        elif change_percent < -0.01:
            trend = "bearish"
        else:
            trend = "neutral"

        # Confidence based on randomness (in production, model uncertainty)
        confidence = round(random.uniform(0.6, 0.9), 4)

        prediction = PredictionResponse(
            symbol=symbol,
            current_price=round(current_price, 2),
            next_day_price=next_day_price,
            confidence=confidence,
            trend=trend,
            timestamp=datetime.now()
        )

        # Store in history
        if symbol not in prediction_history:
            prediction_history[symbol] = []

        prediction_history[symbol].append({
            "timestamp": prediction.timestamp,
            "predicted_price": next_day_price,
            "actual_price": None,
            "confidence": confidence,
            "trend": trend
        })

        return prediction

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@app.get("/predictions/{symbol}", response_model=List[PredictionHistoryItem])
async def get_prediction_history(symbol: str, limit: int = 10) -> List[PredictionHistoryItem]:
    """
    Get prediction history for a given stock symbol
    """
    symbol = symbol.upper()

    if symbol not in prediction_history:
        return []

    history = prediction_history[symbol]

    # Sort by timestamp descending and apply limit
    history_sorted = sorted(history, key=lambda x: x["timestamp"], reverse=True)
    history_limited = history_sorted[:limit]

    return [
        PredictionHistoryItem(
            timestamp=item["timestamp"],
            predicted_price=item["predicted_price"],
            actual_price=item.get("actual_price"),
            confidence=item["confidence"],
            trend=item["trend"]
        )
        for item in history_limited
    ]


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)