import React, { useState } from 'react';
import { MarketItem } from '../types';

interface SymbolDetailModalProps {
  item: MarketItem | null;
  onClose: () => void;
  isWatchlisted: boolean;
  onToggleWatchlist: (symbol: string) => void;
  onExecuteTrade: (symbol: string, type: 'BUY' | 'SELL', shares: number, price: number) => void;
}

export const SymbolDetailModal: React.FC<SymbolDetailModalProps> = ({
  item,
  onClose,
  isWatchlisted,
  onToggleWatchlist,
  onExecuteTrade,
}) => {
  if (!item) return null;

  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y' | 'ALL'>('1M');
  const [chartType, setChartType] = useState<'area' | 'candles'>('area');
  const [hoveredDataPoint, setHoveredDataPoint] = useState<typeof item.historyData[0] | null>(null);
  const [tradeShares, setTradeShares] = useState<number>(1);
  const [tradeSuccessMsg, setTradeSuccessMsg] = useState<string | null>(null);

  const isUp = item.changePercent >= 0;

  // Filter history based on timeframe
  const getFilteredHistory = () => {
    const data = item.historyData || [];
    if (timeframe === '1D') return data.slice(-8);
    if (timeframe === '1W') return data.slice(-14);
    if (timeframe === '1M') return data;
    return data;
  };

  const currentData = getFilteredHistory();
  const prices = currentData.map((d) => d.close);
  const minPrice = Math.min(...prices, item.dayLow || item.price * 0.95);
  const maxPrice = Math.max(...prices, item.dayHigh || item.price * 1.05);
  const range = maxPrice - minPrice || 1;

  const handleTrade = (type: 'BUY' | 'SELL') => {
    onExecuteTrade(item.symbol, type, tradeShares, item.price);
    setTradeSuccessMsg(`Successfully executed ${type} order for ${tradeShares} shares of ${item.symbol} @ $${item.price.toFixed(2)}`);
    setTimeout(() => setTradeSuccessMsg(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 md:p-6 overflow-y-auto">
      <div className="bg-[#1d212d] border border-[#262a35] rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col my-auto">
        {/* Header */}
        <div className="p-5 border-b border-[#262a35] flex items-center justify-between sticky top-0 bg-[#1d212d] z-20">
          <div className="flex items-center gap-3">
            {item.logo ? (
              <img src={item.logo} alt={item.name} className="w-10 h-10 rounded-full object-cover bg-[#262a35]" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#2962ff] text-white flex items-center justify-center font-bold text-sm">
                {item.symbol.slice(0, 3)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-white">{item.symbol}</h3>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#262a35] text-[#c3c5d8]">
                  {item.category}
                </span>
                {item.sector && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#262a35] text-[#2962ff]">
                    {item.sector}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#c3c5d8] font-mono">{item.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onToggleWatchlist(item.symbol)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                isWatchlisted
                  ? 'bg-[#2962ff]/20 text-[#2962ff] border-[#2962ff]/40'
                  : 'bg-[#262a35] text-[#c3c5d8] border-transparent hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {isWatchlisted ? 'star' : 'star_outline'}
              </span>
              <span>{isWatchlisted ? 'Watchlisted' : 'Add Watchlist'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#c3c5d8] hover:text-white hover:bg-[#262a35] transition-colors"
            >
              <span className="material-symbols-outlined text-[24px]">close</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-6">
          {/* Price Overview & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-3xl font-extrabold font-mono text-white">
                ${hoveredDataPoint ? hoveredDataPoint.price.toFixed(2) : item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-sm font-mono font-bold ${isUp ? 'text-[#089981]' : 'text-[#f23645]'}`}>
                  {isUp ? '+' : ''}{item.changeValue >= 0 ? item.changeValue.toFixed(2) : item.changeValue.toFixed(2)} ({isUp ? '+' : ''}{item.changePercent.toFixed(2)}%)
                </span>
                <span className="text-xs text-[#c3c5d8] font-mono">
                  {hoveredDataPoint ? `Date: ${hoveredDataPoint.time}` : 'Real-time Quote'}
                </span>
              </div>
            </div>

            {/* Timeframe & Chart Style Controls */}
            <div className="flex items-center gap-2 bg-[#171b26] p-1.5 rounded-xl border border-[#262a35]">
              {(['1D', '1W', '1M', '1Y', 'ALL'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 text-xs font-mono font-semibold rounded-lg transition-colors ${
                    timeframe === tf ? 'bg-[#2962ff] text-white' : 'text-[#c3c5d8] hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}

              <div className="w-px h-5 bg-[#262a35] mx-1" />

              <button
                onClick={() => setChartType(chartType === 'area' ? 'candles' : 'area')}
                className="p-1.5 rounded-lg text-[#c3c5d8] hover:text-white hover:bg-[#262a35]"
                title="Toggle Chart View"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {chartType === 'area' ? 'candlestick_chart' : 'show_chart'}
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Chart Container */}
          <div className="bg-[#171b26] p-4 rounded-2xl border border-[#262a35] relative h-64 w-full flex flex-col justify-end">
            <svg
              className="w-full h-full overflow-visible"
              viewBox={`0 0 ${currentData.length * 30} 200`}
              preserveAspectRatio="none"
              onMouseLeave={() => setHoveredDataPoint(null)}
            >
              {/* Gradient fill for area chart */}
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isUp ? '#089981' : '#f23645'} stopOpacity="0.35" />
                  <stop offset="100%" stopColor={isUp ? '#089981' : '#f23645'} stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Area & Line */}
              {chartType === 'area' ? (
                <>
                  <path
                    d={`M 0,200 L ${currentData
                      .map((d, i) => {
                        const x = i * 30 + 15;
                        const y = 180 - ((d.price - minPrice) / range) * 160;
                        return `${x},${y}`;
                      })
                      .join(' L ')} L ${(currentData.length - 1) * 30 + 15},200 Z`}
                    fill="url(#chartGradient)"
                  />
                  <path
                    d={`M ${currentData
                      .map((d, i) => {
                        const x = i * 30 + 15;
                        const y = 180 - ((d.price - minPrice) / range) * 160;
                        return `${x},${y}`;
                      })
                      .join(' L ')}`}
                    fill="none"
                    stroke={isUp ? '#089981' : '#f23645'}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                /* Candlestick Rendering */
                currentData.map((d, i) => {
                  const x = i * 30 + 15;
                  const openY = 180 - ((d.open - minPrice) / range) * 160;
                  const closeY = 180 - ((d.close - minPrice) / range) * 160;
                  const highY = 180 - ((d.high - minPrice) / range) * 160;
                  const lowY = 180 - ((d.low - minPrice) / range) * 160;
                  const isCandleGreen = d.close >= d.open;

                  return (
                    <g key={i}>
                      <line x1={x} y1={highY} x2={x} y2={lowY} stroke={isCandleGreen ? '#089981' : '#f23645'} strokeWidth="1.5" />
                      <rect
                        x={x - 6}
                        y={Math.min(openY, closeY)}
                        width="12"
                        height={Math.max(2, Math.abs(openY - closeY))}
                        fill={isCandleGreen ? '#089981' : '#f23645'}
                        rx="1"
                      />
                    </g>
                  );
                })
              )}

              {/* Data points & hover listener */}
              {currentData.map((d, i) => {
                const x = i * 30 + 15;
                const y = 180 - ((d.price - minPrice) / range) * 160;
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="6"
                    className="cursor-pointer fill-transparent hover:fill-[#2962ff] transition-all"
                    onMouseEnter={() => setHoveredDataPoint(d)}
                  />
                );
              })}
            </svg>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#171b26] p-3.5 rounded-xl border border-[#262a35]">
              <span className="text-[11px] font-mono text-[#c3c5d8]">24h High / Low</span>
              <div className="text-sm font-bold font-mono text-white mt-1">
                ${item.dayHigh.toFixed(2)} / ${item.dayLow.toFixed(2)}
              </div>
            </div>

            <div className="bg-[#171b26] p-3.5 rounded-xl border border-[#262a35]">
              <span className="text-[11px] font-mono text-[#c3c5d8]">52-Week Range</span>
              <div className="text-sm font-bold font-mono text-white mt-1">
                ${item.yearLow.toFixed(2)} - ${item.yearHigh.toFixed(2)}
              </div>
            </div>

            <div className="bg-[#171b26] p-3.5 rounded-xl border border-[#262a35]">
              <span className="text-[11px] font-mono text-[#c3c5d8]">Market Cap / Vol</span>
              <div className="text-sm font-bold font-mono text-white mt-1">
                {item.marketCap || 'N/A'} / {item.volume}
              </div>
            </div>

            <div className="bg-[#171b26] p-3.5 rounded-xl border border-[#262a35]">
              <span className="text-[11px] font-mono text-[#c3c5d8]">Technical Summary</span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className={`w-2.5 h-2.5 rounded-full ${item.technicalRating.includes('Buy') ? 'bg-[#089981]' : 'bg-[#f23645]'}`} />
                <span className="text-xs font-bold font-mono text-white">{item.technicalRating}</span>
              </div>
            </div>
          </div>

          {/* Asset Description */}
          <div className="bg-[#171b26] p-4 rounded-xl border border-[#262a35]">
            <h4 className="text-xs font-bold text-[#c3c5d8] uppercase font-mono mb-1.5">About {item.name}</h4>
            <p className="text-xs text-[#dfe2f1] leading-relaxed">{item.description}</p>
          </div>

          {/* Trade Simulator Box */}
          <div className="bg-[#171b26] p-4 rounded-xl border border-[#262a35] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-white">Paper Trade Execution</h4>
              <p className="text-xs text-[#c3c5d8]">Instant order execution using simulated portfolio capital.</p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="flex items-center bg-[#262a35] rounded-lg border border-[#353945] px-2 py-1">
                <span className="text-xs text-[#c3c5d8] mr-2">Qty:</span>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={tradeShares}
                  onChange={(e) => setTradeShares(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 bg-transparent text-white font-mono text-sm focus:outline-none"
                />
              </div>

              <button
                onClick={() => handleTrade('BUY')}
                className="flex-1 sm:flex-none px-4 py-2 bg-[#089981] hover:bg-[#089981]/80 text-white font-bold text-xs rounded-lg transition-colors shadow"
              >
                BUY @ ${(item.price * tradeShares).toFixed(2)}
              </button>

              <button
                onClick={() => handleTrade('SELL')}
                className="flex-1 sm:flex-none px-4 py-2 bg-[#f23645] hover:bg-[#f23645]/80 text-white font-bold text-xs rounded-lg transition-colors shadow"
              >
                SELL
              </button>
            </div>
          </div>

          {tradeSuccessMsg && (
            <div className="p-3 bg-[#089981]/20 border border-[#089981] text-[#089981] text-xs font-mono rounded-xl text-center animate-fade-in">
              {tradeSuccessMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
