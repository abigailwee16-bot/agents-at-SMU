import React, { useState } from 'react';
import { CategoryType } from '../types';

interface HeroCategoryFilterProps {
  selectedCategory: CategoryType;
  onSelectCategory: (category: CategoryType) => void;
}

export const HeroCategoryFilter: React.FC<HeroCategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);

  const categories: CategoryType[] = [
    'US stocks',
    'World stocks',
    'Crypto',
    'Futures',
    'Forex',
    'Government bonds',
    'Corporate bonds',
    'ETFs',
    'Economy',
  ];

  return (
    <div className="flex flex-col items-center justify-center py-12 md:py-16 px-4 md:px-8 relative overflow-hidden">
      {/* Subtle background ambient blue glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-[#2962ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Hero Title with Chevron */}
      <div className="relative flex items-center justify-center gap-3 mb-8">
        <h1 className="text-3xl md:text-5xl font-extrabold text-white text-center tracking-tight">
          Markets, everywhere
        </h1>
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="p-1 rounded-full text-[#c3c5d8] hover:text-white hover:bg-[#262a35] transition-colors focus:outline-none"
          title="Filter Categories"
        >
          <span className={`material-symbols-outlined text-[36px] md:text-[40px] transition-transform duration-200 ${showDropdown ? 'rotate-180 text-[#2962ff]' : ''}`}>
            expand_more
          </span>
        </button>

        {/* Category Dropdown Menu */}
        {showDropdown && (
          <div className="absolute top-full mt-2 w-64 bg-[#1d212d] border border-[#262a35] rounded-xl shadow-2xl z-30 p-2 py-3 flex flex-col gap-1">
            <div className="px-3 pb-2 text-[11px] font-mono text-[#c3c5d8] uppercase border-b border-[#262a35]">
              Select Category View
            </div>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  onSelectCategory(cat);
                  setShowDropdown(false);
                }}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#2962ff] text-white font-semibold'
                    : 'text-[#c3c5d8] hover:bg-[#262a35] hover:text-white'
                }`}
              >
                <span>{cat}</span>
                {selectedCategory === cat && (
                  <span className="material-symbols-outlined text-[16px]">check</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Navigation Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 max-w-4xl mx-auto">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`text-xs md:text-sm font-medium px-4 py-2 rounded-full transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-[#2f3341] text-white shadow-sm ring-1 ring-[#353945]'
                  : 'bg-[#1d212d] text-[#c3c5d8] hover:bg-[#262a37] hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
};
