import { NextRequest, NextResponse } from "next/server";
import { runRuleBasedAnalysis } from "@/lib/analysis";
import { hasInsforgeConfig, insforge } from "@/lib/insforge";
import { AnalysisResponse } from "@/lib/types";

const TIMEFRAME_DAYS: Record<string, string> = {
  "1D": "1",
  "1W": "7",
  "1M": "30",
};

type CoinMarketChart = {
  prices: [number, number][];
  total_volumes: [number, number][];
};

function parseTimeframe(value: string | null): "1D" | "1W" | "1M" {
  if (value === "1W" || value === "1M") return value;
  return "1D";
}

async function fetchFearGreedScore() {
  try {
    const response = await fetch("https://api.alternative.me/fng/?limit=1", {
      next: { revalidate: 300 },
    });
    if (!response.ok) return 50;
    const payload = (await response.json()) as { data?: Array<{ value?: string }> };
    const value = Number(payload.data?.[0]?.value ?? "50");
    return Number.isFinite(value) ? value : 50;
  } catch {
    return 50;
  }
}

async function fetchNewsSentiment(symbol: string) {
  try {
    const response = await fetch("https://min-api.cryptocompare.com/data/v2/news/?lang=EN", {
      next: { revalidate: 120 },
    });
    if (!response.ok) {
      return { positive: 0, negative: 0 };
    }
    const payload = (await response.json()) as { Data?: Array<{ title?: string }> };
    const news = (payload.Data ?? []).filter((item) =>
      (item.title ?? "").toLowerCase().includes(symbol.toLowerCase()),
    );
    const positiveTerms = ["surge", "rally", "adoption", "upgrade", "growth", "record"];
    const negativeTerms = ["hack", "lawsuit", "selloff", "ban", "crash", "liquidation"];
    const score = (headline: string) => {
      const normalized = headline.toLowerCase();
      const positive = positiveTerms.filter((term) => normalized.includes(term)).length;
      const negative = negativeTerms.filter((term) => normalized.includes(term)).length;
      if (positive > negative) return "positive";
      if (negative > positive) return "negative";
      return "neutral";
    };

    return {
      positive: news.filter((item) => score(item.title ?? "") === "positive").length,
      negative: news.filter((item) => score(item.title ?? "") === "negative").length,
    };
  } catch {
    return { positive: 0, negative: 0 };
  }
}

async function synthesizeWithInsforgeAI(base: AnalysisResponse) {
  if (!hasInsforgeConfig || !insforge) return base;

  try {
    const prompt = [
      "Return only valid JSON.",
      "Keys: bias, confidence, scenario, drivers, riskFlags",
      "Keep same intent as this base analysis:",
      JSON.stringify(base),
    ].join("\n");

    const aiResponse = await insforge.ai.chat.completions.create({
      model: "gemini-2.5-flash-lite",
      messages: [{ role: "user", content: prompt }],
    });

    const content = aiResponse?.data?.choices?.[0]?.message?.content;
    if (typeof content !== "string") return base;
    const parsed = JSON.parse(content) as Omit<AnalysisResponse, "coin" | "timeframe">;

    if (!parsed?.bias || !parsed?.scenario || !parsed?.confidence) return base;

    return {
      ...base,
      bias: parsed.bias,
      confidence: Math.max(50, Math.min(95, Number(parsed.confidence))),
      scenario: {
        up: Number(parsed.scenario.up ?? base.scenario.up),
        down: Number(parsed.scenario.down ?? base.scenario.down),
        sideways: Number(parsed.scenario.sideways ?? base.scenario.sideways),
      },
      drivers: Array.isArray(parsed.drivers) ? parsed.drivers : base.drivers,
      riskFlags: Array.isArray(parsed.riskFlags) ? parsed.riskFlags : base.riskFlags,
      metrics: base.metrics
    };
  } catch {
    return base;
  }
}

async function persistAnalysisToInsforge(payload: AnalysisResponse) {
  if (!hasInsforgeConfig || !insforge) return;

  try {
    const db = insforge.database;
    const existingCoin = await db.from("coins").select("id").eq("slug", payload.coin.toLowerCase()).limit(1);
    let coinId = existingCoin?.data?.[0]?.id as string | undefined;

    if (!coinId) {
      const insertedCoin = await db.from("coins").insert([
        {
          symbol: payload.coin.toUpperCase(),
          name: payload.coin.toUpperCase(),
          slug: payload.coin.toLowerCase(),
          active: true,
        },
      ]).select("id");
      const insertedRows = (insertedCoin?.data ?? []) as Array<{ id: string }>;
      coinId = insertedRows[0]?.id;
    }

    if (!coinId) return;

    await db.from("analysis_snapshots").insert([
      {
        coin_id: coinId,
        timeframe: payload.timeframe,
        bias: payload.bias,
        confidence: payload.confidence,
        scenario_up: payload.scenario.up,
        scenario_down: payload.scenario.down,
        scenario_sideways: payload.scenario.sideways,
        rationale_json: {
          drivers: payload.drivers,
          riskFlags: payload.riskFlags,
        },
      },
    ]);
  } catch {
    return;
  }
}

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol")?.toLowerCase() ?? "bitcoin";
  const timeframe = parseTimeframe(request.nextUrl.searchParams.get("timeframe"));
  const days = TIMEFRAME_DAYS[timeframe];

  try {
    const chartResponse = await fetch(
      `https://api.coingecko.com/api/v3/coins/${symbol}/market_chart?vs_currency=usd&days=${days}`,
      {
        next: { revalidate: 120 },
      },
    );

    if (!chartResponse.ok) {
      return NextResponse.json({ error: "Unable to analyze this coin symbol" }, { status: 404 });
    }

    const chart = (await chartResponse.json()) as CoinMarketChart;
    const prices = chart.prices.map((item) => item[1]);
    const volumes = chart.total_volumes.map((item) => item[1]);

    const [fearGreed, news] = await Promise.all([fetchFearGreedScore(), fetchNewsSentiment(symbol)]);
    const result = runRuleBasedAnalysis({
      prices,
      volumes,
      fearGreed,
      positiveNews: news.positive,
      negativeNews: news.negative,
    });

    const base: AnalysisResponse = {
      coin: symbol.toUpperCase(),
      timeframe,
      bias: result.bias,
      confidence: result.confidence,
      scenario: result.scenario,
      drivers: result.drivers,
      riskFlags: result.riskFlags,
      metrics: result.metrics,
    };

    const synthesized = await synthesizeWithInsforgeAI(base);
    await persistAnalysisToInsforge(synthesized);

    return NextResponse.json({
      updatedAt: new Date().toISOString(),
      analysis: synthesized,
      prices: chart.prices, // Pass price history for frontend charts
      volumes: chart.total_volumes // Pass volume history
    });
  } catch {
    return NextResponse.json({ error: "Analysis service unavailable" }, { status: 500 });
  }
}
