import React from 'react';
import { Film, Ghost, Video, Users } from 'lucide-react';
import { HorrorSubgenre } from '../types';

interface CollectionsProps {
  onSelectCollection: (query: string, genre: HorrorSubgenre) => void;
}

const COLLECTIONS = [
  {
    title: 'Slasher Classics',
    description: 'Masked killers and final girls.',
    icon: <Users className="w-6 h-6 text-red-500" />,
    query: 'Classic 80s and 90s slasher movies with iconic killers',
    genre: HorrorSubgenre.SLASHER,
    color: 'from-red-900/40 to-black'
  },
  {
    title: 'Found Footage',
    description: 'Shaky cams and raw terror.',
    icon: <Video className="w-6 h-6 text-green-500" />,
    query: 'Scariest found footage horror movies that feel real',
    genre: HorrorSubgenre.FOUND_FOOTAGE,
    color: 'from-green-900/30 to-black'
  },
  {
    title: 'Supernatural',
    description: 'Ghosts, demons, and the unseen.',
    icon: <Ghost className="w-6 h-6 text-blue-500" />,
    query: 'Terrifying supernatural horror movies with ghosts and hauntings',
    genre: HorrorSubgenre.SUPERNATURAL,
    color: 'from-blue-900/40 to-black'
  },
  {
    title: 'Cult Classics',
    description: 'Bizarre, unique, and unforgettable.',
    icon: <Film className="w-6 h-6 text-purple-500" />,
    query: 'Cult classic horror movies with a dedicated following',
    genre: HorrorSubgenre.ALL,
    color: 'from-purple-900/40 to-black'
  }
];

const Collections: React.FC<CollectionsProps> = ({ onSelectCollection }) => {
  return (
    <div className="mb-10">
      <h3 className="text-xl font-bold text-gray-200 mb-4 flex items-center gap-2">
        <Film className="w-5 h-5 text-blood-500" />
        Curated Collections
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {COLLECTIONS.map((col, idx) => (
          <button
            key={idx}
            onClick={() => onSelectCollection(col.query, col.genre)}
            className={`relative p-4 rounded-xl border border-gray-800 hover:border-blood-700 transition-all duration-300 text-left group overflow-hidden bg-gradient-to-br ${col.color}`}
          >
            <div className="absolute inset-0 bg-dark-900/50 group-hover:bg-dark-900/0 transition-colors" />
            <div className="relative z-10">
              <div className="bg-black/40 w-fit p-2 rounded-lg mb-3 backdrop-blur-sm">
                {col.icon}
              </div>
              <h4 className="font-bold text-white mb-1 group-hover:text-blood-300 transition-colors">{col.title}</h4>
              <p className="text-xs text-gray-400 leading-relaxed">{col.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Collections;