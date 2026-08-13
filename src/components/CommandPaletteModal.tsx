import React, { useState, useEffect } from 'react';
import { MarketItem, NavPath } from '../types';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  allMarkets: MarketItem[];
  onSelectSymbol: (item: MarketItem) => void;
  onNavigate: (path: NavPath) => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  allMarkets,
  onSelectSymbol,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && e.key.toLowerCase() === 'k') || (e.metaKey && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const results = allMarkets.filter(
    (m) =>
      m.symbol.toLowerCase().includes(query.toLowerCase()) ||
      m.name.toLowerCase().includes(query.toLowerCase()) ||
      m.category.toLowerCase().includes(query.toLowerCase())
  );

  const pages: { label: string; path: NavPath; icon: string }[] = [
    { label: 'Markets Dashboard', path: 'markets', icon: 'database' },
    { label: 'Interactive Candlestick Chart', path: 'chart', icon: 'monitoring' },
    { label: 'Market Screener & Scanner', path: 'screener', icon: 'filter_alt' },
    { label: 'Market News Feed', path: 'news', icon: 'newspaper' },
    { label: 'Watchlist & Portfolio Tracker', path: 'watchlist', icon: 'star' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 p-4">
      <div className="bg-[#1d212d] border border-[#262a35] rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl flex flex-col">
        {/* Search Header */}
        <div className="p-4 border-b border-[#262a35] flex items-center gap-3 bg-[#171b26]">
          <span className="material-symbols-outlined text-[#2962ff]">search</span>
          <input
            type="text"
            autoFocus
            placeholder="Type a symbol, company, or page name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-white text-base focus:outline-none placeholder:text-[#c3c5d8]"
          />
          <button
            onClick={onClose}
            className="px-2 py-1 text-xs font-mono text-[#c3c5d8] bg-[#262a35] rounded hover:text-white"
          >
            ESC
          </button>
        </div>

        {/* Results Body */}
        <div className="p-3 max-h-96 overflow-y-auto flex flex-col gap-3">
          {/* Page Links */}
          {query === '' && (
            <div>
              <div className="px-3 py-1 text-[11px] font-mono text-[#c3c5d8] uppercase">Quick Navigation</div>
              {pages.map((p) => (
                <div
                  key={p.path}
                  onClick={() => {
                    onNavigate(p.path);
                    onClose();
                  }}
                  className="px-3 py-2.5 rounded-xl hover:bg-[#262a37] flex items-center gap-3 cursor-pointer text-sm text-white group"
                >
                  <span className="material-symbols-outlined text-[#2962ff]">{p.icon}</span>
                  <span className="font-semibold group-hover:text-[#2962ff] transition-colors">{p.label}</span>
                </div>
              ))}
            </div>
          )}

          {/* Asset Search Results */}
          <div>
            <div className="px-3 py-1 text-[11px] font-mono text-[#c3c5d8] uppercase">
              Instruments ({results.length})
            </div>

            {results.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#c3c5d8]">No matching symbols found.</div>
            ) : (
              results.map((item) => {
                const isUp = item.changePercent >= 0;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      onSelectSymbol(item);
                      onClose();
                    }}
                    className="px-3 py-2.5 rounded-xl hover:bg-[#262a37] flex items-center justify-between cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      {item.logo ? (
                        <img src={item.logo} alt={item.name} className="w-6 h-6 rounded-full object-cover" />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-[#2962ff] text-white font-bold text-[10px] flex items-center justify-center">
                          {item.symbol.slice(0, 2)}
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-white group-hover:text-[#2962ff]">{item.symbol}</span>
                        <span className="text-xs text-[#c3c5d8] font-mono">{item.name}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end font-mono text-xs">
                      <span className="text-white font-semibold">${item.price.toFixed(2)}</span>
                      <span className={isUp ? 'text-[#089981]' : 'text-[#f23645]'}>
                        {isUp ? '+' : ''}{item.changePercent.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
