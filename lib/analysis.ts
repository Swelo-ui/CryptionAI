type AnalyzeInput = {
  prices: number[];
  volumes: number[];
  fearGreed: number;
  positiveNews: number;
  negativeNews: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function stdDev(values: number[]) {
  if (values.length <= 1) return 0;
  const avg = average(values);
  const variance =
    values.reduce((sum, value) => sum + (value - avg) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

function calculateRSI(prices: number[], period: number = 14) {
  if (prices.length <= period) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff > 0) gains += diff;
    else losses -= diff;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    const currentGain = diff > 0 ? diff : 0;
    const currentLoss = diff < 0 ? -diff : 0;

    avgGain = (avgGain * (period - 1) + currentGain) / period;
    avgLoss = (avgLoss * (period - 1) + currentLoss) / period;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

export function runRuleBasedAnalysis(input: AnalyzeInput) {
  const prices = input.prices;
  const volumes = input.volumes;
  const first = prices[0] ?? 0;
  const last = prices[prices.length - 1] ?? 0;
  
  // 1. Trend Analysis
  const trendPct = first > 0 ? ((last - first) / first) * 100 : 0;
  
  // 2. RSI (Momentum)
  const rsi = calculateRSI(prices, 14);
  
  // 3. Volume Analysis
  const volumeNow = volumes[volumes.length - 1] ?? 0;
  const volumeAvg = average(volumes);
  const volumeRatio = volumeAvg > 0 ? volumeNow / volumeAvg : 1;
  
  // 4. Volatility (Risk)
  const returns = prices
    .slice(1)
    .map((price, index) => (prices[index] > 0 ? price / prices[index] - 1 : 0));
  const volatility = stdDev(returns) * 100;

  // 5. Sentiment Composite
  const newsDelta = input.positiveNews - input.negativeNews;
  // Weight recent news higher implicitly by count
  // FearGreed: 0 (Fear) - 100 (Greed). Neutral is 50.
  // Normalize FearGreed to -10 to +10 range
  const fearGreedScore = (input.fearGreed - 50) / 5; 
  const newsScore = clamp(newsDelta * 1.5, -10, 10);
  
  // Composite Scoring Logic
  // Trend: up to +/- 10 points
  // RSI: Overbought (>70) is bearish, Oversold (<30) is bullish. 
  //      Neutral (50) is 0. 
  //      RSI 30 -> +5 score (buy signal)
  //      RSI 70 -> -5 score (sell signal)
  let rsiScore = 0;
  if (rsi < 30) rsiScore = 5 + (30 - rsi) / 2; // Strong buy if extremely low
  else if (rsi > 70) rsiScore = -5 - (rsi - 70) / 2; // Strong sell if extremely high
  else rsiScore = (rsi - 50) / 10; // Mild trend following in between
   
   const trendScore = clamp(trendPct / 2, -10, 10);
   const volumeScore = clamp((volumeRatio - 1) * 5, -5, 5);
  
  // Volatility Penalty: High volatility reduces confidence, doesn't necessarily change direction
  // But extremely high volatility often marks tops/bottoms
  
  const totalScore = trendScore + rsiScore + volumeScore + fearGreedScore + newsScore;
  
  let bias: "Bullish" | "Bearish" | "Neutral" = "Neutral";
  if (totalScore > 3) bias = "Bullish";
  else if (totalScore < -3) bias = "Bearish";
  
  // Confidence Calculation
  // Higher volume confirms the move -> higher confidence
  // Stronger signals (high absolute score) -> higher confidence
  // High volatility -> lower confidence
  
  let rawConfidence = 50 + Math.abs(totalScore) * 3;
  if (volumeRatio > 1.2) rawConfidence += 5;
  if (volatility > 5) rawConfidence -= 10; // Penalty for chaos
  if (input.fearGreed < 20 || input.fearGreed > 80) rawConfidence += 5; // Extreme sentiment often aligns with reversals/continuations
  
  const confidence = clamp(Math.round(rawConfidence), 45, 94); // Cap between 45% and 94%

  // Scenario Probabilities
  let upProb, downProb;
  
  if (bias === "Bullish") {
    upProb = 45 + (confidence - 50); 
    downProb = 20; 
  } else if (bias === "Bearish") {
    downProb = 45 + (confidence - 50);
    upProb = 20;
  } else {
    upProb = 30;
    downProb = 30;
  }
  
  // Adjust remaining for sideways
  let sidewaysProb = 100 - upProb - downProb;
  
  // Normalize to 100 just in case
  const sum = upProb + downProb + sidewaysProb;
  upProb = Math.round((upProb / sum) * 100);
  downProb = Math.round((downProb / sum) * 100);
  sidewaysProb = 100 - upProb - downProb;

  const scenario = {
    up: upProb,
    down: downProb,
    sideways: sidewaysProb,
  };

  const drivers = [
    `RSI is ${rsi.toFixed(1)} (${rsi > 70 ? "Overbought" : rsi < 30 ? "Oversold" : "Neutral"})`,
    `Volume is ${volumeRatio.toFixed(1)}x average`,
    `Market sentiment is ${input.fearGreed} (Fear & Greed)`,
    `Volatility is ${volatility.toFixed(1)}%`,
  ];

  const riskFlags: string[] = [];
  if (volatility > 4) riskFlags.push("High volatility warning");
  if (rsi > 80) riskFlags.push("Extremely overbought - pullback risk");
  if (rsi < 20) riskFlags.push("Extremely oversold - bounce risk");
  if (input.fearGreed > 80) riskFlags.push("Extreme Greed - market overheated");
  if (input.fearGreed < 20) riskFlags.push("Extreme Fear - panic selling");
  if (riskFlags.length === 0) riskFlags.push("No major anomalies detected");

  return {
    bias,
    confidence,
    scenario,
    drivers,
    riskFlags,
    metrics: {
      rsi,
      volatility,
      volumeRatio,
      trendPct
    }
  };
}
