import React from 'react';
import { TRACKS } from '../constants';

export const BackgroundApp: React.FC = () => {
  return (
    <div className="w-full min-h-screen bg-gray-950 p-4 md:p-8 pt-20 overflow-y-auto">
      <div className="max-w-md mx-auto space-y-8">
        
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            My Library
          </h1>
          <p className="text-gray-400 text-sm">Recently played mixes and playlists.</p>
        </div>

        {/* Featured Card */}
        <div className="w-full aspect-video rounded-3xl bg-gradient-to-br from-indigo-900 to-purple-900 p-6 flex flex-col justify-end shadow-2xl relative overflow-hidden group">
            <img src="https://picsum.photos/id/40/600/400" className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay transition-transform duration-700 group-hover:scale-110" alt="Featured" />
            <div className="relative z-10">
                <span className="px-2 py-1 bg-white/20 backdrop-blur-md rounded-lg text-[10px] font-bold uppercase tracking-wider mb-2 inline-block">Featured Playlist</span>
                <h2 className="text-2xl font-bold text-white mb-1">Deep Focus Mix</h2>
                <p className="text-indigo-200 text-xs">Curated for maximum productivity.</p>
            </div>
        </div>

        {/* List */}
        <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Trending Now</h3>
            {TRACKS.map((track, idx) => (
                <div key={track.id} className="flex items-center space-x-4 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
                    <span className="text-gray-600 font-mono text-xs w-4">{idx + 1}</span>
                    <img src={track.coverUrl} className="w-12 h-12 rounded-lg object-cover shadow-sm group-hover:shadow-md transition-shadow" alt={track.title} />
                    <div className="flex-1 min-w-0">
                        <h4 className="text-white text-sm font-medium truncate">{track.title}</h4>
                        <p className="text-gray-500 text-xs truncate">{track.artist}</p>
                    </div>
                    <button className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-700 text-gray-400 hover:border-white hover:text-white transition-all">
                        <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </button>
                </div>
            ))}
             {/* Dummy scroll content */}
             {[1,2,3,4,5].map((i) => (
                <div key={`dummy-${i}`} className="flex items-center space-x-4 p-3 rounded-xl opacity-50 hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 bg-gray-800 rounded-lg animate-pulse"></div>
                    <div className="space-y-2 flex-1">
                        <div className="h-3 w-3/4 bg-gray-800 rounded animate-pulse"></div>
                        <div className="h-2 w-1/2 bg-gray-800 rounded animate-pulse"></div>
                    </div>
                </div>
             ))}
        </div>
      </div>
    </div>
  );
};
