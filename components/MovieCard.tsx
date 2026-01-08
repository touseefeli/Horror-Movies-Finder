import React, { useState } from 'react';
import { Star, Calendar, User, Bookmark, ThumbsUp, Film } from 'lucide-react';
import { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
  isInWatchlist: boolean;
  isLiked: boolean;
  onToggleWatchlist: (e: React.MouseEvent, movie: Movie) => void;
  onToggleLike: (e: React.MouseEvent, movie: Movie) => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ 
  movie, 
  onClick, 
  isInWatchlist, 
  isLiked, 
  onToggleWatchlist, 
  onToggleLike 
}) => {
  const [imageError, setImageError] = useState(false);
  
  // Fallback to a seeded random image if the real poster fails to load
  const fallbackUrl = `https://picsum.photos/seed/${encodeURIComponent(movie.title)}/400/600`;
  const displayImage = !imageError && movie.posterUrl ? movie.posterUrl : fallbackUrl;

  return (
    <div 
      className="group relative bg-dark-800/50 backdrop-blur-sm rounded-xl overflow-hidden border border-gray-800/50 hover:border-blood-500/50 transition-all duration-500 hover:shadow-[0_10px_40px_-10px_rgba(220,38,38,0.2)] hover:-translate-y-1 cursor-pointer flex flex-col h-full"
      onClick={() => onClick(movie)}
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-dark-900">
        <img 
          src={displayImage} 
          alt={movie.title} 
          onError={() => setImageError(true)}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
        />
        
        {/* Elegant Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />
        
        {/* Action Buttons Overlay - Always visible on mobile, hover on desktop */}
        <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-x-2 group-hover:translate-x-0 z-20">
          <button
            onClick={(e) => onToggleWatchlist(e, movie)}
            className={`p-2.5 rounded-full backdrop-blur-md border shadow-lg transition-all active:scale-95 ${
              isInWatchlist 
                ? 'bg-blood-600 border-blood-500 text-white shadow-blood-900/50' 
                : 'bg-black/40 border-white/10 text-gray-200 hover:bg-blood-600 hover:border-blood-500 hover:text-white'
            }`}
            title={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
          >
            <Bookmark className={`w-4 h-4 ${isInWatchlist ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={(e) => onToggleLike(e, movie)}
            className={`p-2.5 rounded-full backdrop-blur-md border shadow-lg transition-all active:scale-95 ${
              isLiked 
                ? 'bg-emerald-600 border-emerald-500 text-white shadow-emerald-900/50' 
                : 'bg-black/40 border-white/10 text-gray-200 hover:bg-emerald-600 hover:border-emerald-500 hover:text-white'
            }`}
            title="More like this"
          >
            <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
          <div className="flex items-center justify-between mb-2">
            <span className="px-2 py-0.5 bg-white/10 text-white text-[10px] tracking-wider uppercase font-semibold rounded backdrop-blur-md border border-white/10">
              {movie.subgenre}
            </span>
            <div className="flex items-center gap-1.5 text-yellow-400 font-bold text-xs bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-md border border-white/5">
              <Star className="w-3 h-3 fill-current" />
              {movie.imdbRating}
            </div>
          </div>
          <h3 className="text-xl font-bold text-white leading-tight font-horror tracking-wide drop-shadow-lg group-hover:text-blood-400 transition-colors">
            {movie.title}
          </h3>
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow relative">
        <div className="flex items-center gap-4 text-xs font-medium text-gray-500 mb-3">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> {movie.year}
          </span>
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" /> {movie.director}
          </span>
        </div>
        <p className="text-sm text-gray-400 line-clamp-3 mb-4 flex-grow leading-relaxed font-light">
          {movie.plot}
        </p>
        <div className="pt-4 border-t border-gray-800/50 mt-auto">
           <div className="flex items-start gap-2">
             <Film className="w-3 h-3 text-blood-500 mt-0.5 flex-shrink-0" />
             <p className="text-xs text-blood-400/80 italic leading-snug">
               "{movie.reason}"
             </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;