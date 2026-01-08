import React, { useEffect, useState } from 'react';
import { X, Globe, Star, Users, ExternalLink, PlayCircle, Tv } from 'lucide-react';
import { Movie, LiveData } from '../types';
import { getLiveMovieInfo } from '../services/geminiService';

interface LiveInfoModalProps {
  movie: Movie | null;
  onClose: () => void;
}

const LiveInfoModal: React.FC<LiveInfoModalProps> = ({ movie, onClose }) => {
  const [liveData, setLiveData] = useState<LiveData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (movie) {
      setLiveData(null);
      setError(null);
      // Automatically fetch live data when opened
      fetchLiveInfo(movie);
    }
  }, [movie]);

  const fetchLiveInfo = async (currentMovie: Movie) => {
    setIsLoading(true);
    try {
      const data = await getLiveMovieInfo(currentMovie.title, currentMovie.year);
      setLiveData(data);
    } catch (err) {
      setError("Failed to connect to the other side (Live data unavailable).");
    } finally {
      setIsLoading(false);
    }
  };

  if (!movie) return null;

  const posterUrl = `https://picsum.photos/seed/${encodeURIComponent(movie.title)}/600/900`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-4xl bg-dark-900 border border-blood-900 rounded-2xl shadow-2xl shadow-blood-900/40 overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-blood-900 rounded-full text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Poster Side */}
        <div className="w-full md:w-1/3 relative h-64 md:h-auto flex-shrink-0">
          <img 
            src={posterUrl} 
            alt={movie.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-900 md:bg-gradient-to-r md:from-transparent md:to-dark-900" />
        </div>

        {/* Content Side */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto custom-scrollbar">
          <div className="mb-6">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">{movie.title}</h2>
            <div className="flex flex-wrap items-center gap-4 text-gray-400 text-sm">
              <span className="px-2 py-1 bg-blood-900/30 border border-blood-900/50 rounded text-blood-300">
                {movie.subgenre}
              </span>
              <span>{movie.year}</span>
              <span className="w-1 h-1 bg-gray-600 rounded-full" />
              <span>{movie.director}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-dark-800 p-4 rounded-xl border border-gray-800">
              <div className="flex items-center gap-2 text-gray-400 mb-1">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-xs uppercase tracking-wider">AI Rating</span>
              </div>
              <p className="text-2xl font-bold text-white">{movie.imdbRating}</p>
            </div>
            <div className="bg-dark-800 p-4 rounded-xl border border-gray-800">
              <div className="flex items-center gap-2 text-gray-400 mb-1">
                <Users className="w-4 h-4 text-blue-400" />
                <span className="text-xs uppercase tracking-wider">Cast</span>
              </div>
              <p className="text-sm text-white line-clamp-2">{movie.cast.join(", ")}</p>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-2">Synopsis</h3>
            <p className="text-gray-300 leading-relaxed">
              {movie.plot}
            </p>
          </div>

          {/* Live Data Section */}
          <div className="border-t border-gray-800 pt-6">
            <div className="flex items-center gap-2 mb-4">
              <Globe className={`w-5 h-5 ${isLoading ? 'text-blood-500 animate-pulse' : 'text-blood-500'}`} />
              <h3 className="text-lg font-semibold text-white">Real-Time Intelligence</h3>
            </div>

            {isLoading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-dark-800 rounded w-3/4"></div>
                <div className="h-4 bg-dark-800 rounded w-1/2"></div>
                <div className="h-10 bg-dark-800 rounded w-full mt-4"></div>
              </div>
            ) : error ? (
              <div className="p-4 bg-red-900/10 border border-red-900/30 rounded text-red-400 text-sm">
                {error}
              </div>
            ) : liveData ? (
              <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
                 
                 {/* Real-time Stats */}
                 <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-2 bg-yellow-500/10 px-3 py-2 rounded-lg border border-yellow-500/20">
                      <Star className="w-5 h-5 text-yellow-500 fill-current" />
                      <div>
                        <span className="block text-xl font-bold text-white leading-none">{liveData.imdbRating}</span>
                        <span className="text-[10px] text-yellow-500/80">IMDb Live</span>
                      </div>
                    </div>
                    {liveData.voteCount && (
                       <div className="flex items-center gap-2 bg-dark-800 px-3 py-2 rounded-lg border border-gray-700">
                         <span className="text-sm font-semibold text-gray-300">{liveData.voteCount}</span>
                       </div>
                    )}
                 </div>

                 {/* Consensus */}
                 <div className="bg-dark-800/50 p-4 rounded-lg border border-blood-900/20 relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-1 h-full bg-blood-600" />
                   <h4 className="text-xs text-blood-400 uppercase tracking-wider mb-1 font-bold">Critical Consensus</h4>
                   <p className="text-gray-300 text-sm leading-relaxed">
                     {liveData.consensus}
                   </p>
                 </div>
                 
                 {/* Where to Watch */}
                 <div>
                    <div className="flex items-center gap-2 mb-2 text-gray-400">
                      <Tv className="w-4 h-4" />
                      <span className="text-xs uppercase tracking-wider">Where to Watch</span>
                    </div>
                    {liveData.streamingPlatforms.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {liveData.streamingPlatforms.map((platform, i) => (
                           <span key={i} className="px-3 py-1 bg-blue-900/30 text-blue-200 border border-blue-800/50 rounded-full text-sm font-medium flex items-center gap-1.5">
                             <PlayCircle className="w-3 h-3" />
                             {platform}
                           </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic">No major streaming availability found.</p>
                    )}
                 </div>

                 {/* Sources */}
                 {liveData.sources.length > 0 && (
                   <div className="pt-2">
                     <p className="text-[10px] text-gray-600 mb-2 uppercase tracking-wider">Verified Sources</p>
                     <div className="flex flex-wrap gap-2">
                       {liveData.sources.map((source, idx) => (
                         <a 
                           key={idx}
                           href={source.uri}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="flex items-center gap-1.5 px-3 py-1.5 bg-dark-800 hover:bg-dark-700 text-[10px] text-gray-400 hover:text-gray-300 rounded transition-colors truncate max-w-[150px] border border-gray-800"
                         >
                           <ExternalLink className="w-3 h-3" />
                           {source.title}
                         </a>
                       ))}
                     </div>
                   </div>
                 )}
              </div>
            ) : null}
          </div>

        </div>
      </div>
    </div>
  );
};

export default LiveInfoModal;