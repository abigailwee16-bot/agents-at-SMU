import React, { useState } from 'react';
import { NewsArticle } from '../types';

interface NewsScreenProps {
  articles: NewsArticle[];
  onSelectSymbolByTicker: (ticker: string) => void;
}

export const NewsScreen: React.FC<NewsScreenProps> = ({
  articles,
  onSelectSymbolByTicker,
}) => {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const categories = ['All', 'Central Banks', 'Tech & AI', 'Crypto', 'Commodities', 'Macro'];

  const filteredArticles = articles.filter(
    (a) => categoryFilter === 'All' || a.category === categoryFilter
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-[#2962ff]">newspaper</span>
          Financial Intelligence & Market News
        </h1>
        <p className="text-sm text-[#c3c5d8]">
          Real-time institutional news stream with sentiment impact analysis and ticker links.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-[#262a35]">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold font-mono transition-all ${
              categoryFilter === cat
                ? 'bg-[#2962ff] text-white shadow-md'
                : 'bg-[#1d212d] text-[#c3c5d8] hover:bg-[#262a35] hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArticles.map((article) => (
          <div
            key={article.id}
            onClick={() => setActiveArticle(article)}
            className="bg-[#1d212d] rounded-2xl border border-[#262a35] overflow-hidden hover:border-[#353945] hover:bg-[#262a37] transition-all cursor-pointer flex flex-col justify-between group shadow-sm"
          >
            <div>
              {/* Article Image Header */}
              <div className="relative h-44 w-full overflow-hidden bg-[#171b26]">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 bg-[#0f131e]/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-mono text-white font-semibold">
                  {article.category}
                </div>
                <div
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold ${
                    article.impact === 'Bullish'
                      ? 'bg-[#089981] text-white'
                      : article.impact === 'Bearish'
                      ? 'bg-[#f23645] text-white'
                      : 'bg-gray-600 text-white'
                  }`}
                >
                  {article.impact}
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex flex-col gap-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#c3c5d8]">
                  <span>{article.source}</span>
                  <span>{article.timeAgo} • {article.readTime}</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-[#2962ff] transition-colors leading-snug">
                  {article.title}
                </h3>
                <p className="text-xs text-[#c3c5d8] line-clamp-2 mt-1">
                  {article.summary}
                </p>
              </div>
            </div>

            {/* Related Symbols Footer */}
            <div className="p-4 bg-[#171b26]/50 border-t border-[#262a35] flex items-center gap-2 overflow-x-auto">
              <span className="text-[10px] font-mono text-[#c3c5d8]">Impacts:</span>
              {article.relatedSymbols.map((sym) => (
                <button
                  key={sym}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSymbolByTicker(sym);
                  }}
                  className="px-2 py-0.5 rounded bg-[#262a35] text-[#2962ff] hover:bg-[#2962ff] hover:text-white transition-colors text-[11px] font-mono font-bold"
                >
                  ${sym}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Article Modal Reader */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1d212d] border border-[#262a35] rounded-2xl max-w-2xl w-full p-6 shadow-2xl flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#262a35] pb-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[#2962ff]">
                <span>{activeArticle.source}</span>
                <span>•</span>
                <span>{activeArticle.timeAgo}</span>
              </div>
              <button
                onClick={() => setActiveArticle(null)}
                className="p-1 rounded text-[#c3c5d8] hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <h2 className="text-xl font-bold text-white">{activeArticle.title}</h2>

            <div className="text-xs text-[#dfe2f1] leading-relaxed font-body">
              {activeArticle.content}
            </div>

            <div className="pt-4 border-t border-[#262a35] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-[#c3c5d8]">Related Symbols:</span>
                {activeArticle.relatedSymbols.map((sym) => (
                  <button
                    key={sym}
                    onClick={() => {
                      onSelectSymbolByTicker(sym);
                      setActiveArticle(null);
                    }}
                    className="px-2 py-1 rounded bg-[#262a35] text-[#2962ff] text-xs font-mono font-bold hover:bg-[#2962ff] hover:text-white transition-colors"
                  >
                    ${sym}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setActiveArticle(null)}
                className="px-4 py-2 bg-[#262a35] text-white text-xs font-bold rounded-xl hover:bg-[#353945]"
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
