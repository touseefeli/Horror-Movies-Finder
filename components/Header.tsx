import React from 'react';
import { Skull, Bookmark } from 'lucide-react';

interface HeaderProps {
  onNavigate: (view: 'home' | 'watchlist') => void;
  currentView: 'home' | 'watchlist';
  watchlistCount: number;
}

const Header: React.FC<HeaderProps> = ({ onNavigate, currentView, watchlistCount }) => {
  return (
    <header className="sticky top-0 z-50 bg-dark-950/80 backdrop-blur-xl border-b border-white/5 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div 
          className="flex items-center gap-3 group cursor-pointer" 
          onClick={() => onNavigate('home')}
        >
          <div className="relative">
             <div className="absolute inset-0 bg-blood-600 blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
             <Skull className="relative w-9 h-9 text-blood-500 group-hover:text-blood-400 transition-colors duration-300" />
          </div>
          <h1 className="text-3xl font-horror text-gray-100 tracking-widest group-hover:text-blood-500 transition-colors duration-300 drop-shadow-md">
            ScreamStream
          </h1>
        </div>
        
        <nav className="flex items-center gap-6">
          <button 
            onClick={() => onNavigate('watchlist')}
            className={`group relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
              currentView === 'watchlist' 
                ? 'bg-blood-900/30 text-blood-400 border border-blood-500/30' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Bookmark className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${currentView === 'watchlist' ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">My Watchlist</span>
            {watchlistCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-blood-600 text-[10px] text-white font-bold ring-2 ring-dark-900">
                {watchlistCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;