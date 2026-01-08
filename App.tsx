import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import MovieCard from './components/MovieCard';
import LiveInfoModal from './components/LiveInfoModal';
import Collections from './components/Collections';
import { getMovieRecommendations, getPersonalizedRecommendations } from './services/geminiService';
import { Movie, HorrorSubgenre, SearchState } from './types';
import { DEFAULT_PROMPTS } from './constants';
import { Ghost, Sparkles, BookmarkX } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'watchlist'>('home');
  
  // Persistence state
  const [watchlist, setWatchlist] = useState<Movie[]>(() => {
    const saved = localStorage.getItem('scream_watchlist');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [likedMovies, setLikedMovies] = useState<string[]>(() => {
    const saved = localStorage.getItem('scream_likes');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchState, setSearchState] = useState<SearchState>({
    query: '',
    genre: HorrorSubgenre.ALL,
    isLoading: false,
    error: null,
    results: []
  });

  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [initialLoaded, setInitialLoaded] = useState(false);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('scream_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('scream_likes', JSON.stringify(likedMovies));
  }, [likedMovies]);

  // Handlers
  const toggleWatchlist = (e: React.MouseEvent, movie: Movie) => {
    e.stopPropagation();
    setWatchlist(prev => {
      const exists = prev.find(m => m.title === movie.title);
      if (exists) return prev.filter(m => m.title !== movie.title);
      return [...prev, movie];
    });
  };

  const toggleLike = (e: React.MouseEvent, movie: Movie) => {
    e.stopPropagation();
    setLikedMovies(prev => {
      const exists = prev.includes(movie.title);
      if (exists) return prev.filter(t => t !== movie.title);
      return [...prev, movie.title];
    });
  };

  const handleSearch = async (query: string, genre: HorrorSubgenre) => {
    setView('home');
    setSearchState(prev => ({ ...prev, query, genre, isLoading: true, error: null }));
    
    try {
      const results = await getMovieRecommendations(query, genre);
      setSearchState(prev => ({ ...prev, results, isLoading: false }));
    } catch (error) {
      setSearchState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: "Something went wrong in the darkness... Try again." 
      }));
    }
  };

  const handlePersonalizedSearch = async () => {
    setView('home');
    setSearchState(prev => ({ ...prev, query: 'Personalized Recommendations', isLoading: true, error: null }));
    try {
      const watchlistTitles = watchlist.map(m => m.title);
      const results = await getPersonalizedRecommendations(likedMovies, watchlistTitles);
      setSearchState(prev => ({ ...prev, results, isLoading: false }));
    } catch (error) {
      setSearchState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: "The spirits are confused. Try adding more liked movies first." 
      }));
    }
  };

  // Initial load
  useEffect(() => {
    if (!initialLoaded) {
      const randomPrompt = DEFAULT_PROMPTS[Math.floor(Math.random() * DEFAULT_PROMPTS.length)];
      handleSearch(randomPrompt, HorrorSubgenre.ALL);
      setInitialLoaded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-dark-950 via-dark-900 to-blood-950 text-gray-100 font-sans selection:bg-blood-500/30 selection:text-white pb-20">
      <Header 
        onNavigate={setView} 
        currentView={view} 
        watchlistCount={watchlist.length}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        
        {view === 'watchlist' ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-4 mb-10 border-b border-white/5 pb-6">
              <div className="p-3 bg-blood-500/10 rounded-2xl border border-blood-500/20">
                <BookmarkX className="w-8 h-8 text-blood-500" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white tracking-tight">Your Nightmares</h2>
                <p className="text-gray-400">Movies you've saved for a rainy night.</p>
              </div>
            </div>

            {watchlist.length === 0 ? (
              <div className="text-center py-32 bg-white/5 rounded-3xl border border-white/5 backdrop-blur-sm">
                <Ghost className="w-20 h-20 text-gray-700 mx-auto mb-6" />
                <h3 className="text-xl font-bold text-gray-300 mb-2">No souls collected yet</h3>
                <p className="text-gray-500 mb-8 max-w-sm mx-auto">Your watchlist is empty. Explore the catalog to find your next scare.</p>
                <button 
                  onClick={() => setView('home')}
                  className="px-8 py-3 bg-white text-dark-950 font-bold rounded-full hover:bg-gray-200 transition-colors shadow-lg shadow-white/10"
                >
                  Browse Movies
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
                {watchlist.map((movie, index) => (
                  <MovieCard 
                    key={`wl-${movie.title}-${index}`} 
                    movie={movie} 
                    onClick={setSelectedMovie}
                    isInWatchlist={true}
                    isLiked={likedMovies.includes(movie.title)}
                    onToggleWatchlist={toggleWatchlist}
                    onToggleLike={toggleLike}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* HOME VIEW */
          <div className="animate-in fade-in duration-700">
            {/* Hero Section */}
            <div className="text-center py-16 md:py-24 space-y-6 relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blood-600/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
              
              <h2 className="text-5xl md:text-7xl font-horror text-transparent bg-clip-text bg-gradient-to-br from-white via-gray-200 to-gray-500 tracking-wider drop-shadow-2xl">
                Uncover Your Next <span className="text-blood-500">Nightmare</span>
              </h2>
              <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto font-light leading-relaxed">
                A curated discovery engine for the macabre. <br/>Powered by AI and real-time intelligence.
              </p>
            </div>

            {/* Personalized Banner */}
            {likedMovies.length > 0 && !searchState.isLoading && (
              <div className="mb-12 relative group overflow-hidden rounded-2xl">
                <div className="absolute inset-0 bg-gradient-to-r from-blood-900/40 via-purple-900/40 to-blood-900/40 opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative bg-dark-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-gradient-to-br from-blood-500 to-purple-600 rounded-xl shadow-lg shadow-purple-900/30">
                      <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">Tailored for You</h3>
                      <p className="text-gray-400">AI analysis based on {likedMovies.length} movies you've liked.</p>
                    </div>
                  </div>
                  <button 
                    onClick={handlePersonalizedSearch}
                    className="w-full sm:w-auto px-8 py-3 bg-white text-dark-900 font-bold rounded-xl hover:bg-gray-100 hover:scale-105 transition-all shadow-xl"
                  >
                    Generate Recommendations
                  </button>
                </div>
              </div>
            )}

            {/* Collections Row */}
            <Collections onSelectCollection={handleSearch} />

            {/* Search */}
            <div className="mb-16 sticky top-20 z-40 bg-dark-950/80 backdrop-blur-xl py-6 -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-white/5 sm:border-none sm:bg-transparent sm:backdrop-blur-none sm:static">
              <SearchBar 
                onSearch={handleSearch} 
                isLoading={searchState.isLoading} 
              />
            </div>

            {/* Results */}
            {searchState.error && (
              <div className="text-center py-12 bg-red-950/30 rounded-2xl border border-red-900/50 backdrop-blur-sm">
                 <Ghost className="w-12 h-12 text-blood-500 mx-auto mb-4" />
                 <p className="text-red-200 text-lg font-medium">{searchState.error}</p>
              </div>
            )}

            {searchState.isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="aspect-[2/3] bg-white/5 rounded-2xl animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
                {searchState.results.map((movie, index) => (
                  <MovieCard 
                    key={`${movie.title}-${index}`} 
                    movie={movie} 
                    onClick={setSelectedMovie}
                    isInWatchlist={watchlist.some(m => m.title === movie.title)}
                    isLiked={likedMovies.includes(movie.title)}
                    onToggleWatchlist={toggleWatchlist}
                    onToggleLike={toggleLike}
                  />
                ))}
              </div>
            )}

            {!searchState.isLoading && searchState.results.length === 0 && !searchState.error && (
               <div className="text-center py-32 opacity-50">
                 <Ghost className="w-24 h-24 mx-auto mb-6 text-gray-800" />
                 <p className="text-gray-500 text-lg">The spirits are quiet...</p>
               </div>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-32 border-t border-white/5 py-12 text-center">
        <p className="text-gray-500 text-sm">© {new Date().getFullYear()} ScreamStream. <span className="text-blood-800">●</span> Data powered by Gemini AI.</p>
      </footer>

      {/* Detail Modal */}
      <LiveInfoModal 
        movie={selectedMovie} 
        onClose={() => setSelectedMovie(null)} 
      />
    </div>
  );
};

export default App;