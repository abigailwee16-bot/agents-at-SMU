import React, { useState, useEffect, useTransition } from 'react';
import { NavPath, CategoryType, MarketItem, PortfolioPosition } from './types';
import { INITIAL_INDICES, INITIAL_MARKETS, FINANCIAL_NEWS } from './data/marketData';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { HeroCategoryFilter } from './components/HeroCategoryFilter';
import { IndexCards } from './components/IndexCards';
import { MarketDataTables } from './components/MarketDataTables';
import { SymbolDetailModal } from './components/SymbolDetailModal';
import { InteractiveChartScreen } from './components/InteractiveChartScreen';
import { ScreenerScreen } from './components/ScreenerScreen';
import { NewsScreen } from './components/NewsScreen';
import { WatchlistScreen } from './components/WatchlistScreen';
import { CommandPaletteModal } from './components/CommandPaletteModal';

export default function App() {
  const [, startTransition] = useTransition();
  const [currentPath, setCurrentPath] = useState<NavPath>('markets');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('US stocks');
  const [indices, setIndices] = useState<MarketItem[]>(INITIAL_INDICES);
  const [markets, setMarkets] = useState<MarketItem[]>(INITIAL_MARKETS);
  const [flashingIds, setFlashingIds] = useState<Set<string>>(new Set());

  const [watchlistSymbols, setWatchlistSymbols] = useState<Set<string>>(
    new Set(['NVDA', 'BTCUSD', 'SPX', 'AAPL'])
  );

  const [portfolioPositions, setPortfolioPositions] = useState<PortfolioPosition[]>([
    { symbol: 'NVDA', shares: 15, avgBuyPrice: 118.20 },
    { symbol: 'BTCUSD', shares: 0.25, avgBuyPrice: 61500.00 },
  ]);

  const [selectedSymbolModal, setSelectedSymbolModal] = useState<MarketItem | null>(null);
  const [selectedChartSymbol, setSelectedChartSymbol] = useState<MarketItem>(INITIAL_MARKETS[0]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAutoLive, setIsAutoLive] = useState(true);

  const allMarketsList = [...indices, ...markets];

  // Live price fluctuation simulation loop
  useEffect(() => {
    if (!isAutoLive) return;

    const interval = setInterval(() => {
      startTransition(() => {
        const pool = [...indices, ...markets];
        if (pool.length === 0) return;

        // Select 2 random items to fluctuate
        const target1 = pool[Math.floor(Math.random() * pool.length)];
        const target2 = pool[Math.floor(Math.random() * pool.length)];

        const updateItem = (item: MarketItem) => {
          const deltaPct = (Math.random() - 0.49) * 0.8; // small tick % change
          const newPrice = Math.max(0.01, item.price * (1 + deltaPct / 100));
          const newChangePct = item.changePercent + deltaPct;
          const newSparkline = [...item.sparkline.slice(1), newPrice];

          return {
            ...item,
            price: Number(newPrice.toFixed(2)),
            changePercent: Number(newChangePct.toFixed(2)),
            sparkline: newSparkline,
          };
        };

        const updatedTarget1 = updateItem(target1);
        const updatedTarget2 = updateItem(target2);

        setIndices((prev) =>
          prev.map((m) => (m.id === target1.id ? updatedTarget1 : m.id === target2.id ? updatedTarget2 : m))
        );

        setMarkets((prev) =>
          prev.map((m) => (m.id === target1.id ? updatedTarget1 : m.id === target2.id ? updatedTarget2 : m))
        );

        setFlashingIds(new Set([target1.id, target2.id]));

        setTimeout(() => {
          setFlashingIds(new Set());
        }, 1200);
      });
    }, 2800);

    return () => clearInterval(interval);
  }, [isAutoLive, indices, markets]);

  // Toggle watchlist symbol
  const handleToggleWatchlist = (symbol: string) => {
    setWatchlistSymbols((prev) => {
      const next = new Set(prev);
      if (next.has(symbol)) next.delete(symbol);
      else next.add(symbol);
      return next;
    });
  };

  // Trade execution
  const handleExecuteTrade = (symbol: string, type: 'BUY' | 'SELL', shares: number, price: number) => {
    setPortfolioPositions((prev) => {
      const existingIndex = prev.findIndex((p) => p.symbol === symbol);
      if (type === 'BUY') {
        if (existingIndex >= 0) {
          const existing = prev[existingIndex];
          const newShares = existing.shares + shares;
          const newAvgPrice = (existing.shares * existing.avgBuyPrice + shares * price) / newShares;
          const updated = [...prev];
          updated[existingIndex] = { symbol, shares: newShares, avgBuyPrice: newAvgPrice };
          return updated;
        } else {
          return [...prev, { symbol, shares, avgBuyPrice: price }];
        }
      } else {
        // SELL
        if (existingIndex >= 0) {
          const existing = prev[existingIndex];
          if (existing.shares <= shares) {
            return prev.filter((p) => p.symbol !== symbol);
          } else {
            const updated = [...prev];
            updated[existingIndex] = { ...existing, shares: existing.shares - shares };
            return updated;
          }
        }
        return prev;
      }
    });
  };

  // Filtered market arrays
  const usStocks = markets.filter((m) => m.category === 'US stocks');
  const crypto = markets.filter((m) => m.category === 'Crypto');
  const otherCategoryItems = markets.filter((m) => m.category === selectedCategory);

  const handleSelectSymbol = (item: MarketItem) => {
    setSelectedSymbolModal(item);
  };

  const handleSelectSymbolByTicker = (ticker: string) => {
    const found = allMarketsList.find((m) => m.symbol === ticker || m.id === ticker.toLowerCase());
    if (found) {
      setSelectedSymbolModal(found);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f131e] text-[#dfe2f1] font-sans antialiased selection:bg-[#2962ff] selection:text-white overflow-x-hidden">
      {/* Persistent Navigation Sidebar */}
      <Sidebar
        currentPath={currentPath}
        onNavigate={(path) => setCurrentPath(path)}
        watchlistCount={watchlistSymbols.size}
      />

      {/* Main Layout Area */}
      <div className="pl-20 min-h-screen flex flex-col">
        {/* Top Bar Header */}
        <Header
          onOpenSearch={() => setIsSearchOpen(true)}
          isAutoLive={isAutoLive}
          onToggleAutoLive={() => setIsAutoLive(!isAutoLive)}
          onSelectSymbol={handleSelectSymbol}
          allMarkets={allMarketsList}
        />

        {/* View Router */}
        <main className="flex-1 pt-16 bg-[#0f131e] w-full">
          {currentPath === 'markets' && (
            <div className="flex flex-col w-full pb-16">
              {/* Hero Category Filter */}
              <HeroCategoryFilter
                selectedCategory={selectedCategory}
                onSelectCategory={(cat) => setSelectedCategory(cat)}
              />

              {/* Main Content Grid */}
              <div className="px-4 md:px-8 flex flex-col gap-12 max-w-7xl mx-auto w-full">
                {/* Index Cards Section */}
                <IndexCards
                  indices={indices}
                  onSelectIndex={handleSelectSymbol}
                  flashingIds={flashingIds}
                />

                {/* Market Data Tables Section */}
                <MarketDataTables
                  usStocks={usStocks}
                  crypto={crypto}
                  otherCategoryItems={otherCategoryItems}
                  activeCategory={selectedCategory}
                  onSelectSymbol={handleSelectSymbol}
                  onToggleWatchlist={handleToggleWatchlist}
                  watchlistSymbols={watchlistSymbols}
                  flashingIds={flashingIds}
                />
              </div>
            </div>
          )}

          {currentPath === 'chart' && (
            <InteractiveChartScreen
              allMarkets={allMarketsList}
              selectedSymbol={selectedChartSymbol}
              onSelectSymbol={(item) => setSelectedChartSymbol(item)}
              onExecuteTrade={handleExecuteTrade}
            />
          )}

          {currentPath === 'screener' && (
            <ScreenerScreen
              allMarkets={allMarketsList}
              onSelectSymbol={handleSelectSymbol}
              onToggleWatchlist={handleToggleWatchlist}
              watchlistSymbols={watchlistSymbols}
            />
          )}

          {currentPath === 'news' && (
            <NewsScreen
              articles={FINANCIAL_NEWS}
              onSelectSymbolByTicker={handleSelectSymbolByTicker}
            />
          )}

          {currentPath === 'watchlist' && (
            <WatchlistScreen
              watchlistSymbols={watchlistSymbols}
              allMarkets={allMarketsList}
              portfolioPositions={portfolioPositions}
              onSelectSymbol={handleSelectSymbol}
              onToggleWatchlist={handleToggleWatchlist}
              onExecuteTrade={handleExecuteTrade}
            />
          )}
        </main>
      </div>

      {/* Symbol Detail Modal / Drawer */}
      <SymbolDetailModal
        item={selectedSymbolModal}
        onClose={() => setSelectedSymbolModal(null)}
        isWatchlisted={selectedSymbolModal ? watchlistSymbols.has(selectedSymbolModal.symbol) : false}
        onToggleWatchlist={handleToggleWatchlist}
        onExecuteTrade={handleExecuteTrade}
      />

      {/* Global Command Palette Search */}
      <CommandPaletteModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        allMarkets={allMarketsList}
        onSelectSymbol={handleSelectSymbol}
        onNavigate={(path) => setCurrentPath(path)}
      />
    </div>
  );
}
