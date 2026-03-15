import { AnalysisResponse, NewsItem, MarketCoin } from "@/lib/types";
import { 
  Area, 
  AreaChart, 
  CartesianGrid, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis 
} from "recharts";
import { 
  LineChart, 
  Zap, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  ExternalLink 
} from "lucide-react";
import { cn, formatCurrency, badgeClassForBias } from "@/lib/utils";

interface DashboardViewProps {
  chartData: { date: string; price: number; timestamp: number }[];
  analysis: AnalysisResponse | null;
  news: NewsItem[];
  loadingAnalysis: boolean;
  selectedCoin: MarketCoin | null;
}

export default function DashboardView({ 
  chartData, 
  analysis, 
  news, 
  loadingAnalysis,
  selectedCoin 
}: DashboardViewProps) {
  
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      
      {/* Top Section: Chart & Smart Analysis */}
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        
        {/* Chart Card */}
        <div className="rounded-xl border border-white/5 bg-[#0c0c0e] p-5 shadow-2xl shadow-black/40">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-medium text-zinc-400">
              <LineChart className="h-4 w-4" />
              Price Action & Volatility
            </h3>
            {selectedCoin && (
               <div className="text-xs text-zinc-500">
                 Current: <span className="text-zinc-300">{formatCurrency(selectedCoin.current_price)}</span>
               </div>
            )}
          </div>
          <div className="h-[300px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    hide={false} 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#71717a', fontSize: 10 }}
                    minTickGap={30}
                  />
                  <YAxis 
                    domain={['auto', 'auto']} 
                    orientation="right" 
                    tick={{ fill: '#71717a', fontSize: 11 }} 
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `$${val}`}
                    width={60}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#f4f4f5' }}
                    itemStyle={{ color: '#818cf8' }}
                    formatter={(value: any) => [formatCurrency(Number(value)), "Price"]}
                    labelStyle={{ display: 'none' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#6366f1" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-zinc-600">
                {loadingAnalysis ? "Loading chart data..." : "No chart data available"}
              </div>
            )}
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="flex flex-col rounded-xl border border-white/5 bg-[#0c0c0e] p-1 shadow-2xl shadow-black/40">
          <div className="flex-1 p-5">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h3 className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-400" />
                  Smart Insight
                </h3>
                <p className="mt-1 text-xs text-zinc-500">
                  Based on volume, RSI, and news sentiment
                </p>
              </div>
              {analysis && (
                <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold border", badgeClassForBias(analysis.bias))}>
                  {analysis.bias}
                </span>
              )}
            </div>

            {analysis ? (
              <div className="space-y-6">
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-bold tracking-tight text-white">{analysis.confidence}%</span>
                  <span className="mb-1.5 text-sm font-medium text-zinc-500">Confidence</span>
                </div>

                {/* Probability Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium text-zinc-400">
                    <span>Bearish</span>
                    <span>Neutral</span>
                    <span>Bullish</span>
                  </div>
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/5">
                    <div style={{ width: `${analysis.scenario.down}%` }} className="bg-rose-500/60" />
                    <div style={{ width: `${analysis.scenario.sideways}%` }} className="bg-zinc-500/40" />
                    <div style={{ width: `${analysis.scenario.up}%` }} className="bg-emerald-500/60" />
                  </div>
                  <div className="flex justify-between text-[10px] text-zinc-600">
                    <span>{analysis.scenario.down}%</span>
                    <span>{analysis.scenario.sideways}%</span>
                    <span>{analysis.scenario.up}%</span>
                  </div>
                </div>

                {/* Key Drivers */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <p className="text-xs font-medium text-zinc-400">Key Drivers</p>
                  <ul className="space-y-1.5">
                    {analysis.drivers.slice(0, 3).map((driver, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-zinc-300">
                        <span className="mt-0.5 h-1 w-1 rounded-full bg-indigo-500 shrink-0" />
                        {driver}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="h-40 animate-pulse bg-white/5 rounded-lg" />
            )}
          </div>
          
          {/* Footer action */}
          <div className="bg-white/5 p-3 rounded-b-xl border-t border-white/5">
            <button className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-medium text-white hover:bg-indigo-500 transition-colors">
              Run Deep Analysis
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Metrics & News */}
      <div className="grid gap-6 md:grid-cols-3">
        
        {/* Technical Metrics */}
        <div className="md:col-span-1 rounded-xl border border-white/5 bg-[#0c0c0e] p-5">
           <h3 className="mb-4 text-sm font-medium text-zinc-400">Technical Signals</h3>
           {analysis?.metrics ? (
             <div className="space-y-4">
               <div className="flex items-center justify-between">
                 <span className="text-sm text-zinc-500">RSI (14)</span>
                 <span className={cn("text-sm font-medium", analysis.metrics.rsi > 70 ? "text-rose-400" : analysis.metrics.rsi < 30 ? "text-emerald-400" : "text-zinc-200")}>
                   {analysis.metrics.rsi.toFixed(1)}
                 </span>
               </div>
               <div className="w-full bg-white/5 rounded-full h-1.5">
                 <div className="bg-zinc-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${analysis.metrics.rsi}%` }} />
               </div>
               
               <div className="flex items-center justify-between pt-2">
                 <span className="text-sm text-zinc-500">Volume Ratio</span>
                 <span className="text-sm font-medium text-zinc-200">{analysis.metrics.volumeRatio.toFixed(2)}x</span>
               </div>
               
               <div className="flex items-center justify-between pt-2">
                 <span className="text-sm text-zinc-500">Volatility</span>
                 <span className={cn("text-sm font-medium", analysis.metrics.volatility > 5 ? "text-amber-400" : "text-zinc-200")}>
                   {analysis.metrics.volatility.toFixed(1)}%
                 </span>
               </div>
             </div>
           ) : (
             <div className="text-xs text-zinc-600">Select a coin to view metrics</div>
           )}
        </div>

        {/* News Feed (Mini) */}
        <div className="md:col-span-2 rounded-xl border border-white/5 bg-[#0c0c0e] p-5">
          <h3 className="mb-4 text-sm font-medium text-zinc-400">Live Market Intelligence</h3>
          <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
            {news.length === 0 ? (
              <p className="text-sm text-zinc-600">No recent news available.</p>
            ) : (
              news.slice(0, 5).map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col gap-1 rounded-lg border border-transparent bg-white/[0.02] p-3 hover:border-white/10 hover:bg-white/[0.04] transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-indigo-400">{item.source}</span>
                    <span className="text-[10px] text-zinc-600">
                      {new Date(item.publishedAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-300 group-hover:text-zinc-100 line-clamp-1">
                    {item.title}
                  </p>
                  <div className="flex gap-2 mt-1">
                    <span className={cn(
                      "flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold",
                      item.sentiment === 'positive' ? "text-emerald-500" : 
                      item.sentiment === 'negative' ? "text-rose-500" : "text-zinc-500"
                    )}>
                      {item.sentiment === 'positive' && <TrendingUp className="h-3 w-3" />}
                      {item.sentiment === 'negative' && <TrendingDown className="h-3 w-3" />}
                      {item.sentiment === 'neutral' && <Minus className="h-3 w-3" />}
                      {item.sentiment}
                    </span>
                  </div>
                </a>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
