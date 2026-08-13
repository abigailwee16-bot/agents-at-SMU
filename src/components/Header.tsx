import React, { useState } from 'react';
import { MarketItem } from '../types';

interface HeaderProps {
  onOpenSearch: () => void;
  isAutoLive: boolean;
  onToggleAutoLive: () => void;
  onSelectSymbol: (symbol: MarketItem) => void;
  allMarkets: MarketItem[];
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  isAutoLive,
  onToggleAutoLive,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const notifications = [
    { id: '1', title: 'BTCUSD Alert', desc: 'Bitcoin crossed $63,000 (+2.15%)', time: '5m ago', type: 'up' },
    { id: '2', title: 'NVDA Rate Upgrade', desc: 'Analyst target raised to $150', time: '25m ago', type: 'up' },
    { id: '3', title: 'WTI Oil Inventory', desc: 'EIA reports +3.2M bbl buildup', time: '1h ago', type: 'down' },
  ];

  return (
    <header className="fixed top-0 left-20 right-0 h-16 bg-[#0f131e]/80 backdrop-blur-xl border-b border-[#262a35] z-40 flex items-center justify-between px-8">
      {/* Search Input Button */}
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={onOpenSearch}
          className="bg-[#262a35] rounded-lg px-4 py-1.5 flex items-center justify-between max-w-md w-full hover:bg-[#2f3341] transition-colors group text-left border border-transparent hover:border-[#353945]"
        >
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[#c3c5d8] text-[20px] group-hover:text-white transition-colors">
              search
            </span>
            <span className="text-[#c3c5d8] text-sm group-hover:text-[#dfe2f1]">
              Search stocks, crypto, forex...
            </span>
          </div>
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-mono bg-[#171b26] text-[#c3c5d8] rounded border border-[#353945]">
            Alt+K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Live Stream Toggle */}
        <button
          onClick={onToggleAutoLive}
          title={isAutoLive ? 'Pause Live Price Updates' : 'Resume Live Price Updates'}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all border ${
            isAutoLive
              ? 'bg-[#089981]/10 text-[#089981] border-[#089981]/30 hover:bg-[#089981]/20'
              : 'bg-[#262a35] text-[#c3c5d8] border-transparent hover:text-white'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${isAutoLive ? 'bg-[#089981] animate-pulse' : 'bg-gray-500'}`} />
          {isAutoLive ? 'LIVE ON' : 'PAUSED'}
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            className="relative p-2 rounded-lg text-[#c3c5d8] hover:text-white hover:bg-[#262a35] transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#2962ff] rounded-full" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-[#1d212d] border border-[#262a35] rounded-xl shadow-2xl z-50 p-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#262a35]">
                <h4 className="text-sm font-semibold text-white">Market Alerts</h4>
                <span className="text-[11px] text-[#2962ff] cursor-pointer hover:underline">Mark all read</span>
              </div>
              <div className="flex flex-col gap-3 mt-3">
                {notifications.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-lg bg-[#171b26] hover:bg-[#262a35] transition-colors cursor-pointer">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">{n.title}</span>
                      <span className="text-[10px] text-[#c3c5d8] font-mono">{n.time}</span>
                    </div>
                    <p className="text-xs text-[#c3c5d8] mt-1">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <div
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            className="w-9 h-9 rounded-full bg-[#2962ff] flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-[#2962ff]/50 transition-all"
          >
            <span className="material-symbols-outlined text-white text-[20px]">person</span>
          </div>

          {showProfile && (
            <div className="absolute right-0 mt-3 w-64 bg-[#1d212d] border border-[#262a35] rounded-xl shadow-2xl z-50 p-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#262a35]">
                <div className="w-10 h-10 rounded-full bg-[#2962ff] flex items-center justify-center">
                  <span className="text-white font-bold">PM</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white">Traders Terminal</span>
                  <span className="text-xs text-[#089981] font-mono">Pro Account</span>
                </div>
              </div>

              <div className="py-3 border-b border-[#262a35]">
                <div className="text-[11px] text-[#c3c5d8] uppercase font-mono">Paper Portfolio Balance</div>
                <div className="text-lg font-bold font-mono text-white mt-0.5">$100,000.00</div>
              </div>

              <div className="flex flex-col gap-2 mt-3 text-xs text-[#c3c5d8]">
                <div className="flex items-center justify-between p-2 rounded hover:bg-[#262a35] cursor-pointer text-white">
                  <span>Theme Mode</span>
                  <span className="text-[11px] font-mono text-[#2962ff] bg-[#2962ff]/10 px-2 py-0.5 rounded">DARK</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded hover:bg-[#262a35] cursor-pointer">
                  <span>Currency Display</span>
                  <span className="text-[11px] font-mono">USD ($)</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
