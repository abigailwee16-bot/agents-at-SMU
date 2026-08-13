import React, { useState } from 'react';
import { MarketItem } from '../types';

interface InteractiveChartScreenProps {
  allMarkets: MarketItem[];
  selectedSymbol: MarketItem;
  onSelectSymbol: (item: MarketItem) => void;
  onExecuteTrade: (symbol: string, type: 'BUY' | 'SELL', shares: number, price: number) => void;
}

export const InteractiveChartScreen: React.FC<InteractiveChartScreenProps> = ({
  allMarkets,
  selectedSymbol,
  onSelectSymbol,
  onExecuteTrade,
}) => {
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y'>('1M');
  const [chartMode, setChartMode] = useState<'candle' | 'line' | 'area'>('candle');
  const [showSMA, setShowSMA] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  const [showRSI, setShowRSI] = useState(false);
  const [tradeShares, setTradeShares] = useState(10);
  const [tradeAlert, setTradeAlert] = useState<string | null>(null);

  const history = selectedSymbol.historyData || [];
  const prices = history.map((d) => d.close);
  const minPrice = Math.min(...prices) * 0.98;
  const maxPrice = Math.max(...prices) * 1.02;
  const priceRange = maxPrice - minPrice || 1;

  // Simple Moving Average 5
  const smaData = history.map((_, idx) => {
    if (idx < 4) return null;
    const slice = history.slice(idx - 4, idx + 1);
    const avg = slice.reduce((acc, curr) => acc + curr.close, 0) / 5;
    return avg;
  });

  const handleTradeSubmit = (type: 'BUY' | 'SELL') => {
    onExecuteTrade(selectedSymbol.symbol, type, tradeShares, selectedSymbol.price);
    setTradeAlert(`Executed ${type} ${tradeShares} shares of ${selectedSymbol.symbol}`);
    setTimeout(() => setTradeAlert(null), 3000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-[#0f131e] text-[#dfe2f1] overflow-hidden">
      {/* Chart Top Bar */}
      <div className="h-14 bg-[#171b26] border-b border-[#262a35] px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          {/* Symbol Selector */}
          <select
            value={selectedSymbol.symbol}
            onChange={(e) => {
              const found = allMarkets.find((m) => m.symbol === e.target.value);
              if (found) onSelectSymbol(found);
            }}
            className="bg-[#262a35] text-white font-bold font-mono px-3 py-1.5 rounded-lg border border-[#353945] focus:outline-none cursor-pointer"
          >
            {allMarkets.map((m) => (
              <option key={m.id} value={m.symbol}>
                {m.symbol} - {m.name} (${m.price.toFixed(2)})
              </option>
            ))}
          </select>

          {/* Price & Change Badge */}
          <div className="flex items-center gap-2 font-mono">
            <span className="text-lg font-bold text-white">
              ${selectedSymbol.price.toFixed(2)}
            </span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded ${
                selectedSymbol.changePercent >= 0
                  ? 'bg-[#089981]/20 text-[#089981]'
                  : 'bg-[#f23645]/20 text-[#f23645]'
              }`}
            >
              {selectedSymbol.changePercent >= 0 ? '+' : ''}
              {selectedSymbol.changePercent.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Timeframe & Technical Indicators Bar */}
        <div className="flex items-center gap-3">
          {/* Timeframes */}
          <div className="flex items-center bg-[#262a35] p-1 rounded-lg">
            {(['1D', '1W', '1M', '1Y'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1 text-xs font-mono rounded ${
                  timeframe === tf ? 'bg-[#2962ff] text-white font-bold' : 'text-[#c3c5d8] hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Chart Type Toggle */}
          <div className="flex items-center bg-[#262a35] p-1 rounded-lg">
            <button
              onClick={() => setChartMode('candle')}
              className={`px-2.5 py-1 text-xs font-mono rounded ${chartMode === 'candle' ? 'bg-[#2962ff] text-white' : 'text-[#c3c5d8]'}`}
            >
              Candles
            </button>
            <button
              onClick={() => setChartMode('area')}
              className={`px-2.5 py-1 text-xs font-mono rounded ${chartMode === 'area' ? 'bg-[#2962ff] text-white' : 'text-[#c3c5d8]'}`}
            >
              Area
            </button>
          </div>

          {/* Overlay Toggles */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSMA(!showSMA)}
              className={`px-2.5 py-1 text-xs font-mono rounded border ${
                showSMA ? 'bg-[#2962ff]/20 text-[#2962ff] border-[#2962ff]' : 'border-[#353945] text-[#c3c5d8]'
              }`}
            >
              SMA 5
            </button>
            <button
              onClick={() => setShowVolume(!showVolume)}
              className={`px-2.5 py-1 text-xs font-mono rounded border ${
                showVolume ? 'bg-[#2962ff]/20 text-[#2962ff] border-[#2962ff]' : 'border-[#353945] text-[#c3c5d8]'
              }`}
            >
              Volume
            </button>
          </div>
        </div>
      </div>

      {/* Main Charting Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* SVG Chart Area */}
        <div className="flex-1 bg-[#0f131e] p-6 relative flex flex-col justify-between">
          {/* SVG Canvas */}
          <div className="relative w-full h-full bg-[#171b26] rounded-2xl border border-[#262a35] p-4 flex flex-col justify-between overflow-hidden">
            <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${history.length * 28} 300`}>
              {/* Grid Lines */}
              {[0, 75, 150, 225, 300].map((yVal, i) => (
                <line key={i} x1="0" y1={yVal} x2={history.length * 28} y2={yVal} stroke="#262a35" strokeDasharray="4 4" />
              ))}

              {/* Volume Bars at bottom */}
              {showVolume &&
                history.map((d, i) => {
                  const x = i * 28 + 14;
                  const maxVol = Math.max(...history.map((h) => h.volume));
                  const barH = (d.volume / maxVol) * 60;
                  const isGreen = d.close >= d.open;

                  return (
                    <rect
                      key={`vol-${i}`}
                      x={x - 4}
                      y={300 - barH}
                      width="8"
                      height={barH}
                      fill={isGreen ? '#089981' : '#f23645'}
                      opacity="0.3"
                    />
                  );
                })}

              {/* Chart Mode Area/Line */}
              {chartMode === 'area' ? (
                <>
                  <path
                    d={`M 0,260 L ${history
                      .map((d, i) => {
                        const x = i * 28 + 14;
                        const y = 260 - ((d.close - minPrice) / priceRange) * 220;
                        return `${x},${y}`;
                      })
                      .join(' L ')} L ${(history.length - 1) * 28 + 14},260 Z`}
                    fill="rgba(41, 98, 255, 0.15)"
                  />
                  <path
                    d={`M ${history
                      .map((d, i) => {
                        const x = i * 28 + 14;
                        const y = 260 - ((d.close - minPrice) / priceRange) * 220;
                        return `${x},${y}`;
                      })
                      .join(' L ')}`}
                    fill="none"
                    stroke="#2962ff"
                    strokeWidth="3"
                  />
                </>
              ) : (
                /* Candlesticks */
                history.map((d, i) => {
                  const x = i * 28 + 14;
                  const openY = 260 - ((d.open - minPrice) / priceRange) * 220;
                  const closeY = 260 - ((d.close - minPrice) / priceRange) * 220;
                  const highY = 260 - ((d.high - minPrice) / priceRange) * 220;
                  const lowY = 260 - ((d.low - minPrice) / priceRange) * 220;
                  const isGreen = d.close >= d.open;

                  return (
                    <g key={`candle-${i}`}>
                      <line x1={x} y1={highY} x2={x} y2={lowY} stroke={isGreen ? '#089981' : '#f23645'} strokeWidth="1.5" />
                      <rect
                        x={x - 6}
                        y={Math.min(openY, closeY)}
                        width="12"
                        height={Math.max(2, Math.abs(openY - closeY))}
                        fill={isGreen ? '#089981' : '#f23645'}
                        rx="1"
                      />
                    </g>
                  );
                })
              )}

              {/* Moving Average Line (SMA 5) */}
              {showSMA && (
                <path
                  d={`M ${smaData
                    .map((val, i) => {
                      if (val === null) return null;
                      const x = i * 28 + 14;
                      const y = 260 - ((val - minPrice) / priceRange) * 220;
                      return `${x},${y}`;
                    })
                    .filter(Boolean)
                    .join(' L ')}`}
                  fill="none"
                  stroke="#ffb59a"
                  strokeWidth="2"
                  strokeDasharray="2 2"
                />
              )}
            </svg>
          </div>
        </div>

        {/* Right Sidebar Trading Panel */}
        <div className="w-80 bg-[#171b26] border-l border-[#262a35] p-5 flex flex-col gap-6 shrink-0 overflow-y-auto">
          <div>
            <h3 className="text-sm font-bold text-white uppercase font-mono mb-1">Order Execution</h3>
            <p className="text-xs text-[#c3c5d8]">Real-time paper trading engine</p>
          </div>

          <div className="flex flex-col gap-4 bg-[#1d212d] p-4 rounded-xl border border-[#262a35]">
            <div>
              <label className="text-xs font-mono text-[#c3c5d8]">Order Shares / Units</label>
              <input
                type="number"
                min="1"
                value={tradeShares}
                onChange={(e) => setTradeShares(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full mt-1 bg-[#171b26] border border-[#353945] rounded-lg p-2 font-mono text-white focus:outline-none focus:border-[#2962ff]"
              />
            </div>

            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#c3c5d8]">Est. Total Value:</span>
              <span className="font-bold text-white">${(selectedSymbol.price * tradeShares).toFixed(2)}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-2">
              <button
                onClick={() => handleTradeSubmit('BUY')}
                className="py-2.5 bg-[#089981] hover:bg-[#089981]/80 text-white font-bold text-xs rounded-xl transition-colors shadow"
              >
                BUY / LONG
              </button>

              <button
                onClick={() => handleTradeSubmit('SELL')}
                className="py-2.5 bg-[#f23645] hover:bg-[#f23645]/80 text-white font-bold text-xs rounded-xl transition-colors shadow"
              >
                SELL / SHORT
              </button>
            </div>
          </div>

          {tradeAlert && (
            <div className="p-3 bg-[#089981]/20 border border-[#089981] text-[#089981] text-xs font-mono rounded-xl text-center">
              {tradeAlert}
            </div>
          )}

          {/* Technical Summary Gauge */}
          <div className="bg-[#1d212d] p-4 rounded-xl border border-[#262a35] flex flex-col gap-2">
            <span className="text-xs font-mono text-[#c3c5d8] uppercase">Technical Verdict</span>
            <div className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#089981]" />
              {selectedSymbol.technicalRating}
            </div>
            <div className="w-full bg-[#262a35] h-2 rounded-full overflow-hidden mt-1 flex">
              <div className="w-1/5 bg-[#f23645]" />
              <div className="w-1/5 bg-[#f23645]/60" />
              <div className="w-1/5 bg-gray-500" />
              <div className="w-1/5 bg-[#089981]/60" />
              <div className="w-1/5 bg-[#089981]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
