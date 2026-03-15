import { useState } from "react";
import { MarketCoin } from "@/lib/types";
import { ArrowDown, ArrowUp, Search, TrendingDown, TrendingUp } from "lucide-react";
import { cn, formatCompact, formatCurrency } from "@/lib/utils";

interface MarketsViewProps {
  coins: MarketCoin[];
  onSelectCoin: (coinId: string) => void;
  selectedCoinId?: string;
}

type SortField = "rank" | "name" | "price" | "change" | "marketCap" | "volume";
type SortDirection = "asc" | "desc";

export default function MarketsView({ coins, onSelectCoin, selectedCoinId }: MarketsViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<SortField>("rank");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc"); // Default to desc for most metrics
      if (field === "rank" || field === "name") setSortDirection("asc");
    }
  };

  const sortedCoins = [...coins]
    .filter((coin) => 
      coin.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      coin.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "rank":
          comparison = a.market_cap_rank - b.market_cap_rank;
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "price":
          comparison = a.current_price - b.current_price;
          break;
        case "change":
          comparison = a.price_change_percentage_24h - b.price_change_percentage_24h;
          break;
        case "marketCap":
          comparison = a.market_cap - b.market_cap;
          break;
        case "volume":
          comparison = a.total_volume - b.total_volume;
          break;
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? <ArrowUp className="ml-1 h-3 w-3" /> : <ArrowDown className="ml-1 h-3 w-3" />;
  };

  return (
    <div className="flex flex-col h-full space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-zinc-100">Cryptocurrency Markets</h2>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search coins..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-64 rounded-md border border-white/10 bg-black/20 pl-9 pr-3 text-sm text-zinc-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 placeholder:text-zinc-600"
          />
        </div>
      </div>

      <div className="rounded-xl border border-white/5 bg-[#0c0c0e] overflow-hidden flex-1 flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-400">
            <thead className="bg-white/5 text-xs uppercase font-medium text-zinc-500">
              <tr>
                <th 
                  className="px-6 py-3 cursor-pointer hover:text-zinc-300 transition-colors"
                  onClick={() => handleSort("rank")}
                >
                  <div className="flex items-center">Rank <SortIcon field="rank" /></div>
                </th>
                <th 
                  className="px-6 py-3 cursor-pointer hover:text-zinc-300 transition-colors"
                  onClick={() => handleSort("name")}
                >
                  <div className="flex items-center">Name <SortIcon field="name" /></div>
                </th>
                <th 
                  className="px-6 py-3 text-right cursor-pointer hover:text-zinc-300 transition-colors"
                  onClick={() => handleSort("price")}
                >
                  <div className="flex items-center justify-end">Price <SortIcon field="price" /></div>
                </th>
                <th 
                  className="px-6 py-3 text-right cursor-pointer hover:text-zinc-300 transition-colors"
                  onClick={() => handleSort("change")}
                >
                  <div className="flex items-center justify-end">24h Change <SortIcon field="change" /></div>
                </th>
                <th 
                  className="px-6 py-3 text-right cursor-pointer hover:text-zinc-300 transition-colors"
                  onClick={() => handleSort("marketCap")}
                >
                  <div className="flex items-center justify-end">Market Cap <SortIcon field="marketCap" /></div>
                </th>
                <th 
                  className="px-6 py-3 text-right cursor-pointer hover:text-zinc-300 transition-colors"
                  onClick={() => handleSort("volume")}
                >
                  <div className="flex items-center justify-end">Volume (24h) <SortIcon field="volume" /></div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sortedCoins.map((coin) => (
                <tr 
                  key={coin.id} 
                  className={cn(
                    "group hover:bg-white/[0.02] transition-colors cursor-pointer",
                    selectedCoinId === coin.id ? "bg-indigo-500/10 hover:bg-indigo-500/15" : ""
                  )}
                  onClick={() => onSelectCoin(coin.id)}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-zinc-500 font-mono text-xs">
                    {coin.market_cap_rank}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img src={coin.image} alt={coin.name} className="h-6 w-6 rounded-full" />
                      <div>
                        <div className="font-medium text-zinc-200 group-hover:text-white transition-colors">
                          {coin.name}
                        </div>
                        <div className="text-xs text-zinc-500 uppercase">{coin.symbol}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-zinc-300">
                    {formatCurrency(coin.current_price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className={cn(
                      "flex items-center justify-end gap-1 font-medium",
                      coin.price_change_percentage_24h >= 0 ? "text-emerald-400" : "text-rose-400"
                    )}>
                      {coin.price_change_percentage_24h >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-zinc-400">
                    ${formatCompact(coin.market_cap)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-zinc-400">
                    ${formatCompact(coin.total_volume)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {sortedCoins.length === 0 && (
            <div className="flex h-32 items-center justify-center text-zinc-500 text-sm">
              No coins found matching "{searchTerm}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
