export type CategoryType =
  | 'US stocks'
  | 'World stocks'
  | 'Crypto'
  | 'Futures'
  | 'Forex'
  | 'Government bonds'
  | 'Corporate bonds'
  | 'ETFs'
  | 'Economy';

export type NavPath = 'markets' | 'chart' | 'news' | 'screener' | 'watchlist';

export interface MarketItem {
  id: string;
  symbol: string;
  name: string;
  category: CategoryType;
  price: number;
  changePercent: number;
  changeValue: number;
  volume: string;
  marketCap?: string;
  logo: string;
  logoBg?: string;
  badge?: string; // e.g. "500", "100", "30"
  badgeBg?: string;
  sparkline: number[]; // relative price points for sparkline SVG
  dayHigh: number;
  dayLow: number;
  yearHigh: number;
  yearLow: number;
  peRatio?: number;
  dividendYield?: string;
  sector?: string;
  description: string;
  technicalRating: 'Strong Sell' | 'Sell' | 'Neutral' | 'Buy' | 'Strong Buy';
  historyData: { time: string; price: number; volume: number; open: number; high: number; low: number; close: number }[];
}

export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  category: string;
  readTime: string;
  summary: string;
  content: string;
  impact: 'Bullish' | 'Bearish' | 'Neutral';
  imageUrl: string;
  relatedSymbols: string[];
}

export interface ScreenerFilter {
  category: string;
  minPrice: number;
  maxPrice: number;
  minChange: number;
  maxChange: number;
  sector: string;
  searchQuery: string;
  sortBy: 'price' | 'changePercent' | 'marketCap' | 'symbol';
  sortOrder: 'asc' | 'desc';
}

export interface WatchlistItem {
  symbol: string;
  addedAt: string;
  alertPriceUpper?: number;
  alertPriceLower?: number;
}

export interface PortfolioPosition {
  symbol: string;
  shares: number;
  avgBuyPrice: number;
}
