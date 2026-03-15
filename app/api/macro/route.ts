import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [fngRes, globalRes] = await Promise.all([
      fetch("https://api.alternative.me/fng/?limit=1"),
      fetch("https://api.coingecko.com/api/v3/global"),
    ]);

    const fngData = await fngRes.json();
    const globalData = await globalRes.json();

    return NextResponse.json({
      fearGreed: fngData.data?.[0] || null,
      global: globalData.data || null,
    });
  } catch (error) {
    console.error("Error fetching macro data:", error);
    return NextResponse.json(
      { error: "Failed to fetch macro data" },
      { status: 500 }
    );
  }
}
