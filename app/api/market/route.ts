import { NextResponse } from "next/server";
import { MarketCoin } from "@/lib/types";

const MARKET_URL =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false&price_change_percentage=24h";

export async function GET() {
  try {
    const response = await fetch(MARKET_URL, {
      next: { revalidate: 30 },
      headers: {
        accept: "application/json",
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Unable to fetch market data" }, { status: 502 });
    }

    const data = (await response.json()) as MarketCoin[];

    return NextResponse.json({
      updatedAt: new Date().toISOString(),
      coins: data,
    });
  } catch {
    return NextResponse.json({ error: "Market service unavailable" }, { status: 500 });
  }
}
