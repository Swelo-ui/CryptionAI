import { NextRequest, NextResponse } from "next/server";
import { NewsItem } from "@/lib/types";

type CryptoCompareNews = {
  id: string;
  title: string;
  url: string;
  source_info?: { name?: string };
  published_on: number;
};

const POSITIVE_TERMS = ["surge", "rally", "adoption", "upgrade", "growth", "record"];
const NEGATIVE_TERMS = ["hack", "lawsuit", "selloff", "ban", "crash", "liquidation"];

function classifySentiment(text: string): "positive" | "negative" | "neutral" {
  const normalized = text.toLowerCase();
  const positive = POSITIVE_TERMS.filter((term) => normalized.includes(term)).length;
  const negative = NEGATIVE_TERMS.filter((term) => normalized.includes(term)).length;
  if (positive > negative) return "positive";
  if (negative > positive) return "negative";
  return "neutral";
}

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol")?.toLowerCase();

  try {
    const response = await fetch("https://min-api.cryptocompare.com/data/v2/news/?lang=EN", {
      next: { revalidate: 120 },
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Unable to fetch news" }, { status: 502 });
    }

    const payload = (await response.json()) as { Data?: CryptoCompareNews[] };
    const baseItems = payload.Data ?? [];
    let filtered = symbol
      ? baseItems.filter((item) => item.title.toLowerCase().includes(symbol))
      : baseItems;

    // Fallback: If filtered news is scarce, append general market news
    if (symbol && filtered.length < 5) {
      const existingIds = new Set(filtered.map(n => n.id));
      const generalNews = baseItems.filter(n => !existingIds.has(n.id)).slice(0, 5 - filtered.length);
      filtered = [...filtered, ...generalNews];
    }

    const news: NewsItem[] = filtered.slice(0, 20).map((item) => ({
      id: item.id,
      title: item.title,
      url: item.url,
      source: item.source_info?.name ?? "CryptoCompare",
      publishedAt: new Date(item.published_on * 1000).toISOString(),
      sentiment: classifySentiment(item.title),
    }));

    return NextResponse.json({
      updatedAt: new Date().toISOString(),
      news,
    });
  } catch {
    return NextResponse.json({ error: "News service unavailable" }, { status: 500 });
  }
}
