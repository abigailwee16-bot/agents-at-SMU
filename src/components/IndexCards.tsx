import React from 'react';
import { MarketItem } from '../types';

interface IndexCardsProps {
  indices: MarketItem[];
  onSelectIndex: (item: MarketItem) => void;
  flashingIds: Set<string>;
}

export const IndexCards: React.FC<IndexCardsProps> = ({
  indices,
  onSelectIndex,
  flashingIds,
}) => {
  return (
    <section className="flex flex-col gap-4">
      {/* Section Header */}
      <div className="flex items-center gap-2 cursor-pointer group w-fit">
        <h2 className="text-xl font-bold text-white group-hover:text-[#2962ff] transition-colors">
          Indices
        </h2>
        <span className="material-symbols-outlined text-[#c3c5d8] group-hover:text-[#2962ff] transition-colors">
          chevron_right
        </span>
      </div>

      {/* Grid of Index Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {indices.map((item) => {
          const isUp = item.changePercent >= 0;
          const isFlashing = flashingIds.has(item.id);

          return (
            <div
              key={item.id}
              onClick={() => onSelectIndex(item)}
              className={`bg-[#1d212d] rounded-xl p-4 flex items-center justify-between hover:bg-[#262a37] cursor-pointer transition-all duration-200 border border-transparent hover:border-[#353945] shadow-sm ${
                isFlashing ? (isUp ? 'flash-up' : 'flash-down') : ''
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Badge Icon */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${
                    item.badge === '500'
                      ? 'bg-[#93000a] text-[#ffdad6]'
                      : 'bg-[#2962ff] text-white'
                  }`}
                >
                  {item.badge || item.symbol.slice(0, 3)}
                </div>

                <div className="flex flex-col">
                  <span className="text-base font-semibold text-white">
                    {item.name}
                  </span>
                  <span className="text-xs font-mono text-[#c3c5d8]">
                    {item.symbol}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end">
                <span className="text-sm font-semibold font-mono text-white">
                  {item.price.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span
                  className={`text-xs font-mono font-medium ${
                    isUp ? 'text-[#089981]' : 'text-[#f23645]'
                  }`}
                >
                  {isUp ? '+' : ''}
                  {item.changePercent.toFixed(2)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
