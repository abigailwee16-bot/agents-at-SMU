import React from 'react';
import { MarketItem, PortfolioPosition } from '../types';

interface WatchlistScreenProps {
  watchlistSymbols: Set<string>;
  allMarkets: MarketItem[];
  portfolioPositions: PortfolioPosition[];
  onSelectSymbol: (item: MarketItem) => void;
  onToggleWatchlist: (symbol: string) => void;
  onExecuteTrade: (symbol: string, type: 'BUY' | 'SELL', shares: number, price: number) => void;
}

export const WatchlistScreen: React.FC<WatchlistScreenProps> = ({
  watchlistSymbols,
  allMarkets,
  portfolioPositions,
  onSelectSymbol,
  onToggleWatchlist,
  onExecuteTrade,
}) => {
  const watchlistedItems = allMarkets.filter((m) => watchlistSymbols.has(m.symbol));

  // Portfolio calculations
  let holdingsValue = 0;
  let totalCost = 0;

  const resolvedHoldings = portfolioPositions.map((pos) => {
    const marketItem = allMarkets.find((m) => m.symbol === pos.symbol);
    const currentPrice = marketItem ? marketItem.price : pos.avgBuyPrice;
    const value = pos.shares * currentPrice;
    const cost = pos.shares * pos.avgBuyPrice;
    const profit = value - cost;
    const profitPercent = cost > 0 ? (profit / cost) * 100 : 0;

    holdingsValue += value;
    totalCost += cost;

    return {
      ...pos,
      marketItem,
      currentPrice,
      value,
      cost,
      profit,
      profitPercent,
    };
  });

  const cashBalance = 100000 - totalCost;
  const totalAccountValue = cashBalance + holdingsValue;
  const totalProfit = holdingsValue - totalCost;
  const totalProfitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-8">
      {/* Portfolio Overview Banner */}
      <div className="bg-[#1d212d] p-6 rounded-2xl border border-[#262a35] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-mono text-[#c3c5d8] uppercase">Paper Trading Account Equity</span>
          <div className="text-3xl font-extrabold font-mono text-white mt-1">
            ${totalAccountValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-3 mt-1.5 text-xs font-mono">
            <span className="text-[#c3c5d8]">Total P&L:</span>
            <span className={`font-bold ${totalProfit >= 0 ? 'text-[#089981]' : 'text-[#f23645]'}`}>
              {totalProfit >= 0 ? '+' : ''}${totalProfit.toFixed(2)} ({totalProfitPercent >= 0 ? '+' : ''}{totalProfitPercent.toFixed(2)}%)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t md:border-t-0 md:border-l border-[#262a35] pt-4 md:pt-0 md:pl-6">
          <div>
            <span className="text-[11px] font-mono text-[#c3c5d8]">Holdings Value</span>
            <div className="text-base font-bold font-mono text-white mt-0.5">
              ${holdingsValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div>
            <span className="text-[11px] font-mono text-[#c3c5d8]">Unallocated Cash</span>
            <div className="text-base font-bold font-mono text-white mt-0.5">
              ${cashBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* Active Holdings Table */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-[#2962ff]">account_balance_wallet</span>
          Active Portfolio Holdings
        </h2>

        <div className="bg-[#1d212d] rounded-2xl overflow-hidden border border-[#262a35]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#171b26] border-b border-[#262a35] text-xs font-mono text-[#c3c5d8]">
                <th className="p-3 pl-6">Symbol</th>
                <th className="p-3 text-right">Shares</th>
                <th className="p-3 text-right">Avg Buy</th>
                <th className="p-3 text-right">Current</th>
                <th className="p-3 text-right">Total Value</th>
                <th className="p-3 text-right">Unrealized P&L</th>
                <th className="p-3 text-right pr-6">Action</th>
              </tr>
            </thead>
            <tbody>
              {resolvedHoldings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-xs text-[#c3c5d8]">
                    No active positions yet. Click any asset in Markets or Chart to execute a trade!
                  </td>
                </tr>
              ) : (
                resolvedHoldings.map((pos) => (
                  <tr key={pos.symbol} className="border-b border-[#262a35]/40 hover:bg-[#262a37] transition-all">
                    <td className="p-3 pl-6 font-bold text-white font-mono">{pos.symbol}</td>
                    <td className="p-3 text-right text-xs font-mono text-white">{pos.shares}</td>
                    <td className="p-3 text-right text-xs font-mono text-[#c3c5d8]">${pos.avgBuyPrice.toFixed(2)}</td>
                    <td className="p-3 text-right text-xs font-mono text-white">${pos.currentPrice.toFixed(2)}</td>
                    <td className="p-3 text-right text-xs font-mono text-white font-bold">${pos.value.toFixed(2)}</td>
                    <td className={`p-3 text-right text-xs font-mono font-bold ${pos.profit >= 0 ? 'text-[#089981]' : 'text-[#f23645]'}`}>
                      {pos.profit >= 0 ? '+' : ''}${pos.profit.toFixed(2)} ({pos.profitPercent.toFixed(2)}%)
                    </td>
                    <td className="p-3 pr-6 text-right">
                      <button
                        onClick={() => onExecuteTrade(pos.symbol, 'SELL', pos.shares, pos.currentPrice)}
                        className="px-2.5 py-1 bg-[#f23645]/20 hover:bg-[#f23645] text-[#f23645] hover:text-white rounded text-xs font-mono font-bold transition-colors"
                      >
                        Sell All
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Starred Watchlist Table */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-[#2962ff]">star</span>
          Custom Watchlist ({watchlistedItems.length})
        </h2>

        <div className="bg-[#1d212d] rounded-2xl overflow-hidden border border-[#262a35]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#171b26] border-b border-[#262a35] text-xs font-mono text-[#c3c5d8]">
                <th className="p-3 pl-6">Symbol</th>
                <th className="p-3 text-right">Price</th>
                <th className="p-3 text-right">24h Change</th>
                <th className="p-3 text-right pr-6">Action</th>
              </tr>
            </thead>
            <tbody>
              {watchlistedItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-xs text-[#c3c5d8]">
                    Your watchlist is empty. Star items anywhere on Precision Markets to pin them here!
                  </td>
                </tr>
              ) : (
                watchlistedItems.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelectSymbol(item)}
                    className="border-b border-[#262a35]/40 hover:bg-[#262a37] transition-all cursor-pointer"
                  >
                    <td className="p-3 pl-6">
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleWatchlist(item.symbol);
                          }}
                          className="text-[#2962ff]"
                        >
                          <span className="material-symbols-outlined text-[18px]">star</span>
                        </button>
                        <span className="font-bold text-white font-mono">{item.symbol}</span>
                        <span className="text-xs text-[#c3c5d8]">{item.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-right text-xs font-mono text-white font-semibold">
                      ${item.price.toFixed(2)}
                    </td>
                    <td
                      className={`p-3 text-right text-xs font-mono font-bold ${
                        item.changePercent >= 0 ? 'text-[#089981]' : 'text-[#f23645]'
                      }`}
                    >
                      {item.changePercent >= 0 ? '+' : ''}
                      {item.changePercent.toFixed(2)}%
                    </td>
                    <td className="p-3 pr-6 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSymbol(item);
                        }}
                        className="px-2.5 py-1 bg-[#2962ff]/20 text-[#2962ff] hover:bg-[#2962ff] hover:text-white rounded text-xs font-mono font-bold transition-colors"
                      >
                        Trade / View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
