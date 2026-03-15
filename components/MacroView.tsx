import { useEffect, useState } from "react";
import { formatCompact, formatCurrency, formatPercent } from "@/lib/utils";
import { Activity, Globe, TrendingUp, TrendingDown, DollarSign, Database, PieChart } from "lucide-react";
import { clsx } from "clsx";

interface MacroData {
  fearGreed: {
    value: string;
    value_classification: string;
    timestamp: string;
    time_until_update: string;
  } | null;
  global: {
    total_market_cap: { usd: number };
    total_volume: { usd: number };
    market_cap_percentage: { btc: number; eth: number };
    market_cap_change_percentage_24h_usd: number;
    active_cryptocurrencies: number;
    markets: number;
  } | null;
}

export default function MacroView() {
  const [data, setData] = useState<MacroData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMacro() {
      try {
        const res = await fetch("/api/macro");
        if (!res.ok) throw new Error("Failed to fetch macro data");
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError("Unable to load global market data at this time.");
      } finally {
        setLoading(false);
      }
    }
    loadMacro();
  }, []);

  if (loading) {
    return (
      <div className="p-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-64 rounded-xl border border-white/5 bg-[#0c0c0e] animate-pulse" />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500">
        <p>{error || "No data available."}</p>
      </div>
    );
  }

  const fngValue = parseInt(data.fearGreed?.value || "50");
  const fngLabel = data.fearGreed?.value_classification || "Neutral";
  
  // Color for Fear & Greed
  const getFngColor = (val: number) => {
    if (val >= 75) return "text-emerald-400"; // Extreme Greed
    if (val >= 55) return "text-emerald-500"; // Greed
    if (val <= 25) return "text-rose-400"; // Extreme Fear
    if (val <= 45) return "text-rose-500"; // Fear
    return "text-amber-400"; // Neutral
  };

  return (
    <div className="p-6 h-full overflow-y-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
          <Globe className="h-5 w-5 text-indigo-500" />
          Global Market Overview
        </h2>
        <span className="text-xs text-zinc-500">
          Last updated: {new Date().toLocaleTimeString()}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Fear & Greed Index */}
        <div className="rounded-xl border border-white/5 bg-[#0c0c0e] p-6 flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500 opacity-50" />
          <h3 className="text-sm font-medium text-zinc-400 mb-4 uppercase tracking-wider">Fear & Greed Index</h3>
          
          <div className="relative flex items-center justify-center mb-4">
            <svg className="h-32 w-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-zinc-800"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={351}
                strokeDashoffset={351 - (351 * fngValue) / 100}
                className={clsx("transition-all duration-1000 ease-out", getFngColor(fngValue))}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={clsx("text-3xl font-bold", getFngColor(fngValue))}>
                {fngValue}
              </span>
            </div>
          </div>
          
          <p className={clsx("text-lg font-semibold", getFngColor(fngValue))}>
            {fngLabel}
          </p>
          <p className="mt-2 text-xs text-zinc-500 max-w-[200px]">
            Market sentiment based on volatility, momentum, and social media.
          </p>
        </div>

        {/* Global Market Cap */}
        <div className="rounded-xl border border-white/5 bg-[#0c0c0e] p-6 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="h-5 w-5 text-indigo-400" />
              <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Global Market Cap</h3>
            </div>
            <div className="text-3xl font-bold text-white mb-2">
              {data.global?.total_market_cap?.usd 
                ? formatCompact(data.global.total_market_cap.usd)
                : "---"}
            </div>
            <div className={clsx(
              "flex items-center gap-1 text-sm font-medium",
              (data.global?.market_cap_change_percentage_24h_usd ?? 0) >= 0 ? "text-emerald-400" : "text-rose-400"
            )}>
              {(data.global?.market_cap_change_percentage_24h_usd ?? 0) >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              {Math.abs(data.global?.market_cap_change_percentage_24h_usd ?? 0).toFixed(2)}% (24h)
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-white/5">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500">Total Volume (24h)</span>
              <span className="text-zinc-200 font-mono">
                {data.global?.total_volume?.usd 
                  ? formatCompact(data.global.total_volume.usd)
                  : "---"}
              </span>
            </div>
          </div>
        </div>

        {/* Market Dominance */}
        <div className="rounded-xl border border-white/5 bg-[#0c0c0e] p-6 flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <PieChart className="h-5 w-5 text-amber-400" />
              <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Dominance</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-zinc-300 font-medium">Bitcoin (BTC)</span>
                  <span className="text-zinc-400">{data.global?.market_cap_percentage?.btc.toFixed(1)}%</span>
                </div>
                <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-amber-500 rounded-full" 
                    style={{ width: `${data.global?.market_cap_percentage?.btc}%` }} 
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-zinc-300 font-medium">Ethereum (ETH)</span>
                  <span className="text-zinc-400">{data.global?.market_cap_percentage?.eth.toFixed(1)}%</span>
                </div>
                <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full" 
                    style={{ width: `${data.global?.market_cap_percentage?.eth}%` }} 
                  />
                </div>
              </div>
              
              <div className="pt-2 text-xs text-zinc-500 flex items-center gap-1">
                <Database className="h-3 w-3" />
                Active Cryptos: {data.global?.active_cryptocurrencies.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
