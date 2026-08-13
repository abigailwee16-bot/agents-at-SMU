import React from 'react';
import { NavPath } from '../types';

interface SidebarProps {
  currentPath: NavPath;
  onNavigate: (path: NavPath) => void;
  watchlistCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath, onNavigate, watchlistCount }) => {
  const navItems: { path: NavPath; icon: string; label: string; badge?: number }[] = [
    { path: 'chart', icon: 'monitoring', label: 'Interactive Chart' },
    { path: 'markets', icon: 'database', label: 'Markets Dashboard' },
    { path: 'news', icon: 'newspaper', label: 'Market News' },
    { path: 'screener', icon: 'filter_alt', label: 'Market Screener' },
    { path: 'watchlist', icon: 'star', label: 'Watchlist & Portfolio', badge: watchlistCount },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-20 bg-[#171b26] z-50 flex flex-col items-center py-6 border-r border-[#262a35]">
      {/* Brand Logo */}
      <div 
        onClick={() => onNavigate('markets')}
        className="mb-10 cursor-pointer group flex flex-col items-center"
        title="Precision Markets"
      >
        <span className="material-symbols-outlined text-[#2962ff] text-3xl group-hover:scale-110 transition-transform">
          query_stats
        </span>
      </div>

      {/* Navigation Icons */}
      <nav className="flex flex-col gap-6 w-full items-center">
        {navItems.map((item) => {
          const isActive = currentPath === item.path;
          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              data-path={item.path}
              title={item.label}
              className={`relative p-3 rounded-xl transition-all group ${
                isActive
                  ? 'bg-[#2962ff]/20 text-[#2962ff]'
                  : 'text-[#c3c5d8] hover:bg-[#262a35] hover:text-[#dfe2f1]'
              }`}
            >
              <span className="material-symbols-outlined text-[24px]">
                {item.icon}
              </span>

              {/* Badge for watchlist items */}
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#2962ff] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}

              {/* Hover Tooltip */}
              <span className="absolute left-20 ml-2 px-2.5 py-1 bg-[#262a35] text-white text-xs font-medium rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Live Indicator */}
      <div className="mt-auto flex flex-col items-center gap-3">
        <div className="relative group cursor-pointer" title="System Live - Realtime Stream Active">
          <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#089981] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#089981]"></span>
          </span>
          <span className="absolute left-20 ml-2 px-2 py-1 bg-[#262a35] text-[#089981] text-[11px] font-mono rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            LIVE STREAM
          </span>
        </div>
      </div>
    </aside>
  );
};
