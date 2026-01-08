import React, { useState } from 'react';
import { Search, Flame } from 'lucide-react';
import { HorrorSubgenre } from '../types';

interface SearchBarProps {
  onSearch: (query: string, genre: HorrorSubgenre) => void;
  isLoading: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState<HorrorSubgenre>(HorrorSubgenre.ALL);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query, genre);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-500 group-focus-within:text-blood-500 transition-colors" />
        </div>
        <input
          type="text"
          className="block w-full pl-11 pr-4 py-4 bg-dark-800 border border-gray-800 rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blood-900 focus:border-transparent transition-all shadow-lg"
          placeholder="Describe the scare you're looking for... (e.g., 'Isolation in snowy mountains')"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="submit"
          disabled={isLoading}
          className="absolute inset-y-2 right-2 px-6 bg-blood-700 hover:bg-blood-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isLoading ? (
            <span className="animate-spin">⟳</span>
          ) : (
            <>
              Find
            </>
          )}
        </button>
      </form>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {Object.values(HorrorSubgenre).map((g) => (
          <button
            key={g}
            onClick={() => setGenre(g)}
            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              genre === g
                ? 'bg-blood-900/50 text-blood-200 border border-blood-700'
                : 'bg-dark-800 text-gray-400 border border-transparent hover:border-gray-700'
            }`}
          >
            {g}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SearchBar;