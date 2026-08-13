import React from 'react';
import { MarketItem } from '../types';

interface MarketDataTablesProps {
  usStocks: MarketItem[];
  crypto: MarketItem[];
  otherCategoryItems?: MarketItem[];
  activeCategory: string;
  onSelectSymbol: (item: MarketItem) => void;
  onToggleWatchlist: (symbol: string) => void;
  watchlistSymbols: Set<string>;
  flashingIds: Set<string>;
}

export const MarketDataTables: React.FC<MarketDataTablesProps> = ({
  usStocks,
  crypto,
  otherCategoryItems = [],
  activeCategory,
  onSelectSymbol,
  onToggleWatchlist,
  watchlistSymbols,
  flashingIds,
}) => {
  // Helper to render SVG sparkline path from numbers
  const renderSparkline = (data: number[], isUp: boolean) => {
    if (!data || data.length < 2) return null;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const width = 80;
    const height = 20;

    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${x},${y}`;
    });

    const pathD = `M ${points.join(' L ')}`;

    return (
      <svg className="w-16 h-6 ml-auto inline-block overflow-visible" viewBox="0 0 80 20">
        <path
          d={pathD}
          fill="none"
          stroke={isUp ? '#089981' : '#f23645'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  const isCustomCategory = activeCategory !== 'US stocks' && activeCategory !== 'Crypto';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Table 1: Primary Category or US Stocks */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group">
            <h2 className="text-lg font-bold text-white group-hover:text-[#2962ff] transition-colors">
              {isCustomCategory ? activeCategory : 'US stocks'}
            </h2>
            <span className="material-symbols-outlined text-[#c3c5d8] group-hover:text-[#2962ff] transition-colors">
              chevron_right
            </span>
          </div>
        </div>

        <div className="bg-[#1d212d] rounded-xl overflow-hidden shadow-sm border border-[#262a35]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#171b26] border-b border-[#262a35]">
                <th className="p-3 text-xs font-mono text-[#c3c5d8] font-medium pl-4">Symbol</th>
                <th className="p-3 text-xs font-mono text-[#c3c5d8] font-medium text-right">Price</th>
                <th className="p-3 text-xs font-mono text-[#c3c5d8] font-medium text-right">Chg %</th>
                <th className="p-3 text-xs font-mono text-[#c3c5d8] font-medium text-right pr-4">Trend</th>
              </tr>
            </thead>
            <tbody>
              {(isCustomCategory ? otherCategoryItems : usStocks).map((item, idx) => {
                const isUp = item.changePercent >= 0;
                const isWatchlisted = watchlistSymbols.has(item.symbol);
                const isFlashing = flashingIds.has(item.id);

                return (
                  <tr
                    key={item.id}
                    onClick={() => onSelectSymbol(item)}
                    className={`hover:bg-[#262a37] transition-all duration-150 group cursor-pointer border-b border-[#262a35]/40 last:border-0 ${
                      idx % 2 === 1 ? 'bg-[#0f131e]/30' : ''
                    } ${isFlashing ? (isUp ? 'flash-up' : 'flash-down') : ''}`}
                  >
                    <td className="p-3 pl-4">
                      <div className="flex items-center gap-3">
                        {/* Star Watchlist Toggle */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWatchlist(item.symbol);
                          }}
                          className={`p-1 rounded text-xs transition-colors ${
                            isWatchlisted ? 'text-[#2962ff]' : 'text-gray-600 hover:text-gray-300'
                          }`}
                          title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {isWatchlisted ? 'star' : 'star_outline'}
                          </span>
                        </button>

                        {/* Symbol Icon */}
                        {item.logo ? (
                          <img
                            src={item.logo}
                            alt={item.name}
                            className="w-6 h-6 rounded-full object-cover bg-[#262a35]"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-[#262a35] text-white flex items-center justify-center text-[10px] font-bold">
                            {item.symbol.slice(0, 2)}
                          </div>
                        )}

                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-white group-hover:text-[#2962ff] transition-colors">
                            {item.symbol}
                          </span>
                          <span className="text-xs font-mono text-[#c3c5d8]">
                            {item.name}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-sm font-mono text-white text-right tabular-nums">
                      {item.price.toLocaleString('en-US', {
                        minimumFractionDigits: item.price < 10 ? 3 : 2,
                        maximumFractionDigits: item.price < 10 ? 4 : 2,
                      })}
                    </td>
                    <td
                      className={`p-3 text-sm font-mono text-right tabular-nums font-medium ${
                        isUp ? 'text-[#089981]' : 'text-[#f23645]'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {item.changePercent.toFixed(2)}%
                    </td>
                    <td className="p-3 pr-4 text-right">
                      {renderSparkline(item.sparkline, isUp)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Table 2: Crypto (or Forex / Secondary) */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group">
            <h2 className="text-lg font-bold text-white group-hover:text-[#2962ff] transition-colors">
              Crypto
            </h2>
            <span className="material-symbols-outlined text-[#c3c5d8] group-hover:text-[#2962ff] transition-colors">
              chevron_right
            </span>
          </div>
        </div>

        <div className="bg-[#1d212d] rounded-xl overflow-hidden shadow-sm border border-[#262a35]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#171b26] border-b border-[#262a35]">
                <th className="p-3 text-xs font-mono text-[#c3c5d8] font-medium pl-4">Symbol</th>
                <th className="p-3 text-xs font-mono text-[#c3c5d8] font-medium text-right">Price</th>
                <th className="p-3 text-xs font-mono text-[#c3c5d8] font-medium text-right">Chg %</th>
                <th className="p-3 text-xs font-mono text-[#c3c5d8] font-medium text-right pr-4">Mkt Cap</th>
              </tr>
            </thead>
            <tbody>
              {crypto.map((item, idx) => {
                const isUp = item.changePercent > 0;
                const isZero = item.changePercent === 0;
                const isWatchlisted = watchlistSymbols.has(item.symbol);
                const isFlashing = flashingIds.has(item.id);

                return (
                  <tr
                    key={item.id}
                    onClick={() => onSelectSymbol(item)}
                    className={`hover:bg-[#262a37] transition-all duration-150 group cursor-pointer border-b border-[#262a35]/40 last:border-0 ${
                      idx % 2 === 1 ? 'bg-[#0f131e]/30' : ''
                    } ${isFlashing ? (isUp ? 'flash-up' : 'flash-down') : ''}`}
                  >
                    <td className="p-3 pl-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWatchlist(item.symbol);
                          }}
                          className={`p-1 rounded text-xs transition-colors ${
                            isWatchlisted ? 'text-[#2962ff]' : 'text-gray-600 hover:text-gray-300'
                          }`}
                          title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {isWatchlisted ? 'star' : 'star_outline'}
                          </span>
                        </button>

                        {item.logo ? (
                          <img
                            src={item.logo}
                            alt={item.name}
                            className="w-6 h-6 rounded-full object-cover bg-[#262a35]"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-[#262a35] text-white flex items-center justify-center text-[10px] font-bold">
                            {item.symbol.slice(0, 2)}
                          </div>
                        )}

                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-white group-hover:text-[#2962ff] transition-colors">
                            {item.symbol}
                          </span>
                          <span className="text-xs font-mono text-[#c3c5d8]">
                            {item.name}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-sm font-mono text-white text-right tabular-nums">
                      {item.price.toLocaleString('en-US', {
                        minimumFractionDigits: item.price < 10 ? 3 : 2,
                        maximumFractionDigits: item.price < 10 ? 3 : 2,
                      })}
                    </td>
                    <td
                      className={`p-3 text-sm font-mono text-right tabular-nums font-medium ${
                        isZero
                          ? 'text-[#c3c5d8]'
                          : isUp
                          ? 'text-[#089981]'
                          : 'text-[#f23645]'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {item.changePercent.toFixed(2)}%
                    </td>
                    <td className="p-3 pr-4 text-xs font-mono text-[#c3c5d8] text-right tabular-nums">
                      {item.marketCap || 'N/A'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
