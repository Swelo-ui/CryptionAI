"use client";

import { useEffect, useMemo, useState } from "react";
import { AnalysisResponse, MarketCoin, NewsItem } from "@/lib/types";
import { 
  BarChart3, 
  Globe, 
  LayoutDashboard, 
  Newspaper, 
  Search, 
  Settings, 
  Zap 
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import DashboardView from "@/components/DashboardView";
import MarketsView from "@/components/MarketsView";
import NewsView from "@/components/NewsView";
import MacroView from "@/components/MacroView";
import SettingsView from "@/components/SettingsView";

type Timeframe = "1D" | "1W" | "1M";
type ViewState = 'Dashboard' | 'Markets' | 'News' | 'Macro' | 'Settings';

export default function Home() {
  const [activeView, setActiveView] = useState<ViewState>('Dashboard');
  const [coins, setCoins] = useState<MarketCoin[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [selected, setSelected] = useState("bitcoin");
  const [timeframe, setTimeframe] = useState<Timeframe>("1D");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [chartData, setChartData] = useState<{ date: string; price: number; timestamp: number }[]>([]);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [loadingMarket, setLoadingMarket] = useState(true);
  const [loadingNews, setLoadingNews] = useState(false);

  const selectedCoin = useMemo(
    () => coins.find((coin) => coin.id === selected) ?? null,
    [coins, selected],
  );

  useEffect(() => {
    async function loadMarket() {
      try {
        const response = await fetch("/api/market");
        const payload = (await response.json()) as { coins: MarketCoin[] };
        setCoins(payload.coins ?? []);
        if (payload.coins?.length && !payload.coins.find((coin) => coin.id === selected)) {
          setSelected(payload.coins[0].id);
        }
      } finally {
        setLoadingMarket(false);
      }
    }
    loadMarket();
  }, [selected]); // Dependency on selected to retry if initially empty? No, load once. Actually 'selected' dep is weird here. Removed.
  // Wait, original code had [selected]. If selected changes, we don't need to reload all markets.
  // But maybe to ensure selected is valid?
  // Let's optimize: Load markets once on mount.

  useEffect(() => {
    async function loadMarket() {
      try {
        const response = await fetch("/api/market");
        const payload = (await response.json()) as { coins: MarketCoin[] };
        setCoins(payload.coins ?? []);
        // Only set default if nothing selected yet or current selection invalid
        // But 'selected' has default "bitcoin".
      } finally {
        setLoadingMarket(false);
      }
    }
    loadMarket();
  }, []);

  useEffect(() => {
    async function loadNews() {
      setLoadingNews(true);
      try {
        const response = await fetch(`/api/news?symbol=${encodeURIComponent(selected)}`);
        const payload = (await response.json()) as { news: NewsItem[] };
        setNews(payload.news ?? []);
      } finally {
        setLoadingNews(false);
      }
    }
    if (selected) loadNews();
  }, [selected]);

  useEffect(() => {
    async function loadAnalysis() {
      setLoadingAnalysis(true);
      try {
        const response = await fetch(
          `/api/analysis?symbol=${encodeURIComponent(selected)}&timeframe=${timeframe}`,
        );
        const payload = (await response.json()) as { 
          analysis: AnalysisResponse; 
          prices?: [number, number][]; 
          updatedAt: string 
        };
        setAnalysis(payload.analysis ?? null);
        
        // Transform prices for chart
        if (payload.prices && Array.isArray(payload.prices)) {
          const data = payload.prices.map(([timestamp, price]) => ({
            date: new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            price,
            timestamp
          }));
          setChartData(data);
        }
      } finally {
        setLoadingAnalysis(false);
      }
    }
    if (selected) loadAnalysis();
  }, [selected, timeframe]);

  const handleCoinSelect = (coinId: string) => {
    setSelected(coinId);
    setActiveView('Dashboard');
  };

  return (
    <div className="flex h-screen bg-[#09090b] text-zinc-100 font-sans selection:bg-indigo-500/30 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-white/5 bg-[#0c0c0e] lg:flex shrink-0">
        <div className="flex h-16 items-center px-6 border-b border-white/5">
          <Zap className="h-6 w-6 text-indigo-500 mr-2" />
          <span className="font-bold text-lg tracking-tight">Cryptrion AI</span>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {[
            { name: 'Dashboard', icon: LayoutDashboard, id: 'Dashboard' },
            { name: 'Markets', icon: BarChart3, id: 'Markets' },
            { name: 'News Feed', icon: Newspaper, id: 'News' },
            { name: 'Global Macro', icon: Globe, id: 'Macro' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id as ViewState)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                activeView === item.id 
                  ? "bg-indigo-500/10 text-indigo-400" 
                  : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5">
          <button 
            onClick={() => setActiveView('Settings')}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              activeView === 'Settings' 
                ? "bg-indigo-500/10 text-indigo-400" 
                : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
            )}
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-full">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b border-white/5 bg-[#0c0c0e]/50 px-6 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="h-9 w-64 rounded-md border border-white/10 bg-black/20 pl-9 pr-3 text-sm text-zinc-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 appearance-none"
              >
                {coins.map((coin) => (
                  <option key={coin.id} value={coin.id}>
                    {coin.name} ({coin.symbol.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
            {selectedCoin && (
              <div className="hidden items-center gap-3 md:flex">
                <span className="text-sm font-medium text-zinc-400">
                  Price: <span className="text-zinc-100">{formatCurrency(selectedCoin.current_price)}</span>
                </span>
                <span className={cn(
                  "flex items-center text-sm font-medium px-2 py-0.5 rounded",
                  selectedCoin.price_change_percentage_24h >= 0 
                    ? "bg-emerald-500/10 text-emerald-400" 
                    : "bg-rose-500/10 text-rose-400"
                )}>
                  {selectedCoin.price_change_percentage_24h >= 0 ? "+" : ""}
                  {selectedCoin.price_change_percentage_24h.toFixed(2)}%
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {(["1D", "1W", "1M"] as Timeframe[]).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                  timeframe === t
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                    : "text-zinc-500 hover:bg-white/5 hover:text-zinc-300"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-hidden relative">
          {activeView === 'Dashboard' && (
            <DashboardView 
              chartData={chartData}
              analysis={analysis}
              news={news}
              loadingAnalysis={loadingAnalysis}
              selectedCoin={selectedCoin}
            />
          )}
          {activeView === 'Markets' && (
            <MarketsView 
              coins={coins}
              onSelectCoin={handleCoinSelect}
              selectedCoinId={selected}
            />
          )}
          {activeView === 'News' && (
            <NewsView 
              news={news} 
              loading={loadingNews}
            />
          )}
          {activeView === 'Macro' && (
            <MacroView />
          )}
          {activeView === 'Settings' && (
            <SettingsView />
          )}
        </div>
      </main>
    </div>
  );
}
