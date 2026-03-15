import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCompact(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "percent",
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value / 100);
}

export function badgeClassForBias(bias: string) {
  if (bias === "Bullish") return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
  if (bias === "Bearish") return "bg-rose-500/15 text-rose-400 border-rose-500/30";
  return "bg-blue-500/15 text-blue-300 border-blue-500/30";
}
