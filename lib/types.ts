export type MarketCoin = {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
  image: string;
};

export type NewsItem = {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  sentiment: "positive" | "negative" | "neutral";
};

export type AnalysisResponse = {
  coin: string;
  timeframe: "1D" | "1W" | "1M";
  bias: "Bullish" | "Bearish" | "Neutral";
  confidence: number;
  scenario: {
    up: number;
    down: number;
    sideways: number;
  };
  drivers: string[];
  riskFlags: string[];
  metrics?: {
    rsi: number;
    volatility: number;
    volumeRatio: number;
    trendPct: number;
  };
};
