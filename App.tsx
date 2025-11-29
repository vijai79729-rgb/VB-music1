import React, { useState, useEffect, useRef } from 'react';
import { FloatingShutter } from './components/FloatingShutter';
import { TRACKS } from './constants';
import { Track } from './types';

const App: React.FC = () => {
  // Global App State
  const [tracks, setTracks] = useState<Track[]>(TRACKS);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // Refs
  const audioRef = useRef<HTMLAudioElement>(null);
  const timerRef = useRef<number | null>(null);

  const currentTrack = tracks[currentTrackIndex];

  // cleanup object URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      tracks.forEach(track => {
        if (track.audioSrc) {
          URL.revokeObjectURL(track.audioSrc);
        }
      });
    };
  }, []);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setProgress(0);
    setIsPlaying(true); // Auto-play next
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setProgress(0);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (newProgress: number) => {
    setProgress(newProgress);
    if (currentTrack.audioSrc && audioRef.current) {
      audioRef.current.currentTime = newProgress * currentTrack.duration;
    }
  };

  const handleAddMusic = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newTracks: Track[] = Array.from(e.target.files).map((item) => {
        const file = item as File;
        return {
          id: crypto.randomUUID(),
          title: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
          artist: 'Local File',
          coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop', // Generic music placeholder
          duration: 0, // Will be updated on load
          audioSrc: URL.createObjectURL(file)
        };
      });

      setTracks((prev) => [...prev, ...newTracks]);
      // Optional: Auto-play the first new track? 
      // Let's just let the user see it in the list.
    }
  };

  // Audio Playback Logic
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (currentTrack.audioSrc) {
      // It's a real local file
      if (audio.src !== currentTrack.audioSrc) {
        audio.src = currentTrack.audioSrc;
        audio.load();
      }

      if (isPlaying) {
        audio.play().catch(e => console.error("Playback failed", e));
      } else {
        audio.pause();
      }
    } else {
      // It's a simulated track
      audio.pause();
      audio.src = "";
    }
  }, [currentTrack, isPlaying]);

  // Handle Metadata Load (for duration)
  const onLoadedMetadata = () => {
    if (audioRef.current && currentTrack.audioSrc) {
      const duration = audioRef.current.duration;
      if (duration && duration !== Infinity && duration !== currentTrack.duration) {
         setTracks(prev => prev.map(t => t.id === currentTrack.id ? { ...t, duration } : t));
      }
    }
  };

  // Handle Real Audio Time Update
  const onTimeUpdate = () => {
    if (audioRef.current && currentTrack.audioSrc && currentTrack.duration > 0) {
      setProgress(audioRef.current.currentTime / currentTrack.duration);
    }
  };

  const onEnded = () => {
    handleNext();
  };

  // Simulation for default tracks (that don't have audioSrc)
  useEffect(() => {
    if (isPlaying && !currentTrack.audioSrc) {
      timerRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 1) {
            handleNext();
            return 0;
          }
          return prev + (1 / currentTrack.duration);
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentTrack]);

  return (
    <div className="relative w-full h-full bg-gray-900 overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
         <div className="w-64 h-64 bg-purple-500 rounded-full blur-[100px]"></div>
      </div>

      {/* Hidden Audio Element for real playback */}
      <audio 
        ref={audioRef}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={onEnded}
      />

      <FloatingShutter 
        tracks={tracks}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        onNext={handleNext}
        onPrev={handlePrev}
        progress={progress}
        onSeek={handleSeek}
        onAddMusic={handleAddMusic}
        onSelectTrack={(index) => {
          setCurrentTrackIndex(index);
          setProgress(0);
          setIsPlaying(true);
        }}
      />
      
      <div className="fixed bottom-10 left-0 right-0 text-center text-white/20 text-xs font-mono uppercase tracking-[0.2em] pointer-events-none">
        Floating Control
      </div>
    </div>
  );
};

export default App;