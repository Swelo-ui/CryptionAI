import { NewsItem } from "@/lib/types";
import { ExternalLink, Newspaper, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewsViewProps {
  news: NewsItem[];
  loading?: boolean;
}

export default function NewsView({ news, loading }: NewsViewProps) {
  if (loading) {
    return (
      <div className="p-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-48 rounded-xl border border-white/5 bg-[#0c0c0e] animate-pulse" />
        ))}
      </div>
    );
  }

  if (news.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-zinc-500">
        <Newspaper className="h-12 w-12 mb-4 opacity-20" />
        <p>No recent news available.</p>
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-y-auto">
      <h2 className="text-xl font-bold text-zinc-100 mb-6 flex items-center gap-2">
        <Newspaper className="h-5 w-5 text-indigo-500" />
        Latest Market News
      </h2>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {news.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col justify-between rounded-xl border border-white/5 bg-[#0c0c0e] p-5 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="flex items-center gap-1.5 font-medium text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                  {item.source}
                </span>
                <span>{new Date(item.publishedAt).toLocaleDateString()}</span>
              </div>
              
              <h3 className="text-sm font-medium text-zinc-200 group-hover:text-white leading-relaxed line-clamp-3">
                {item.title}
              </h3>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
              <div className={cn(
                "flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-md border",
                item.sentiment === 'positive' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : 
                item.sentiment === 'negative' ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : 
                "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
              )}>
                {item.sentiment === 'positive' && <TrendingUp className="h-3 w-3" />}
                {item.sentiment === 'negative' && <TrendingDown className="h-3 w-3" />}
                {item.sentiment === 'neutral' && <Minus className="h-3 w-3" />}
                {item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1)}
              </div>
              
              <ExternalLink className="h-4 w-4 text-zinc-600 group-hover:text-indigo-400 transition-colors" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
