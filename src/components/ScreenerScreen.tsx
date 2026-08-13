import React, { useState } from 'react';
import { MarketItem } from '../types';

interface ScreenerScreenProps {
  allMarkets: MarketItem[];
  onSelectSymbol: (item: MarketItem) => void;
  onToggleWatchlist: (symbol: string) => void;
  watchlistSymbols: Set<string>;
}

export const ScreenerScreen: React.FC<ScreenerScreenProps> = ({
  allMarkets,
  onSelectSymbol,
  onToggleWatchlist,
  watchlistSymbols,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [changeFilter, setChangeFilter] = useState<'all' | 'gainers' | 'losers'>('all');
  const [sortBy, setSortBy] = useState<'price' | 'changePercent' | 'symbol'>('changePercent');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredMarkets = allMarkets
    .filter((m) => {
      const matchesQuery =
        m.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;
      const matchesChange =
        changeFilter === 'all'
          ? true
          : changeFilter === 'gainers'
          ? m.changePercent > 0
          : m.changePercent < 0;

      return matchesQuery && matchesCategory && matchesChange;
    })
    .sort((a, b) => {
      let result = 0;
      if (sortBy === 'price') result = a.price - b.price;
      else if (sortBy === 'changePercent') result = a.changePercent - b.changePercent;
      else result = a.symbol.localeCompare(b.symbol);

      return sortOrder === 'desc' ? -result : result;
    });

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-[#2962ff]">filter_alt</span>
          Market Screener & Scanner
        </h1>
        <p className="text-sm text-[#c3c5d8]">
          Filter and scan thousands of equity, crypto, forex, and futures instruments in real time.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#1d212d] p-5 rounded-2xl border border-[#262a35] flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#c3c5d8] text-[20px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search symbol or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#171b26] border border-[#353945] rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-[#2962ff]"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'US stocks', 'Crypto', 'Forex', 'Futures', 'ETFs'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all ${
                categoryFilter === cat
                  ? 'bg-[#2962ff] text-white shadow'
                  : 'bg-[#171b26] text-[#c3c5d8] hover:bg-[#262a35] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Change Filter Toggles */}
        <div className="flex items-center gap-2 bg-[#171b26] p-1 rounded-xl border border-[#353945]">
          <button
            onClick={() => setChangeFilter('all')}
            className={`px-3 py-1 text-xs font-mono rounded-lg ${
              changeFilter === 'all' ? 'bg-[#2962ff] text-white' : 'text-[#c3c5d8]'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setChangeFilter('gainers')}
            className={`px-3 py-1 text-xs font-mono rounded-lg ${
              changeFilter === 'gainers' ? 'bg-[#089981] text-white' : 'text-[#c3c5d8]'
            }`}
          >
            Gainers
          </button>
          <button
            onClick={() => setChangeFilter('losers')}
            className={`px-3 py-1 text-xs font-mono rounded-lg ${
              changeFilter === 'losers' ? 'bg-[#f23645] text-white' : 'text-[#c3c5d8]'
            }`}
          >
            Losers
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-[#1d212d] rounded-2xl overflow-hidden shadow-sm border border-[#262a35]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#171b26] border-b border-[#262a35] text-xs font-mono text-[#c3c5d8]">
              <th className="p-4 pl-6">Symbol / Company</th>
              <th className="p-4">Category</th>
              <th
                onClick={() => {
                  setSortBy('price');
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                }}
                className="p-4 text-right cursor-pointer hover:text-white"
              >
                Price {sortBy === 'price' && (sortOrder === 'desc' ? '↓' : '↑')}
              </th>
              <th
                onClick={() => {
                  setSortBy('changePercent');
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                }}
                className="p-4 text-right cursor-pointer hover:text-white"
              >
                Change % {sortBy === 'changePercent' && (sortOrder === 'desc' ? '↓' : '↑')}
              </th>
              <th className="p-4 text-right">Volume</th>
              <th className="p-4 text-right pr-6">Verdict</th>
            </tr>
          </thead>
          <tbody>
            {filteredMarkets.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#c3c5d8] text-sm">
                  No market instruments matched your screener filters.
                </td>
              </tr>
            ) : (
              filteredMarkets.map((item, idx) => {
                const isUp = item.changePercent >= 0;
                const isWatchlisted = watchlistSymbols.has(item.symbol);

                return (
                  <tr
                    key={item.id}
                    onClick={() => onSelectSymbol(item)}
                    className={`hover:bg-[#262a37] transition-all cursor-pointer border-b border-[#262a35]/40 last:border-0 ${
                      idx % 2 === 1 ? 'bg-[#0f131e]/20' : ''
                    }`}
                  >
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWatchlist(item.symbol);
                          }}
                          className={`text-xs ${isWatchlisted ? 'text-[#2962ff]' : 'text-gray-600'}`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {isWatchlisted ? 'star' : 'star_outline'}
                          </span>
                        </button>

                        {item.logo ? (
                          <img
                            src={item.logo}
                            alt={item.name}
                            className="w-7 h-7 rounded-full object-cover bg-[#262a35]"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#2962ff] text-white font-bold text-xs flex items-center justify-center">
                            {item.symbol.slice(0, 2)}
                          </div>
                        )}

                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white hover:text-[#2962ff]">
                            {item.symbol}
                          </span>
                          <span className="text-xs text-[#c3c5d8] font-mono">{item.name}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-xs font-mono text-[#c3c5d8]">{item.category}</td>

                    <td className="p-4 text-sm font-mono text-right text-white font-semibold">
                      ${item.price.toFixed(2)}
                    </td>

                    <td
                      className={`p-4 text-sm font-mono text-right font-bold ${
                        isUp ? 'text-[#089981]' : 'text-[#f23645]'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {item.changePercent.toFixed(2)}%
                    </td>

                    <td className="p-4 text-xs font-mono text-right text-[#c3c5d8]">
                      {item.volume}
                    </td>

                    <td className="p-4 pr-6 text-right">
                      <span
                        className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-md ${
                          item.technicalRating.includes('Buy')
                            ? 'bg-[#089981]/20 text-[#089981]'
                            : 'bg-[#f23645]/20 text-[#f23645]'
                        }`}
                      >
                        {item.technicalRating}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
