import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, X, Music, Settings, Zap, Sliders, Palette, ListMusic, Volume2, Volume1, VolumeX, Check, FolderOpen, Plus } from 'lucide-react';
import { Track, ControlState, Position, ShutterSettings } from '../types';

interface FloatingShutterProps {
  tracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  progress: number; // 0 to 1
  onSeek?: (newProgress: number) => void;
  onAddMusic: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelectTrack: (index: number) => void;
}

const DEFAULT_SETTINGS: ShutterSettings = {
  backgroundColor: '#111827', // gray-900
  iconColor: '#ffffff',
  opacity: 0.9,
  sizeScale: 1.0,
  snapToEdges: false,
  showOverApps: true,
  pulseAnimation: false,
  sidebarTheme: 'black',
};

// Theme definitions
const THEMES = {
  black: { 
    name: 'Black', 
    bg: 'bg-black/60', 
    border: 'border-white/5', 
    text: 'text-white', 
    subText: 'text-gray-400', 
    activeText: 'text-white',
    sliderTrack: 'bg-white/10', 
    sliderThumb: 'bg-gray-300',
    playBtn: 'bg-white text-black',
    swatch: 'bg-gray-950',
    hoverBg: 'hover:bg-white/10',
    activeBg: 'bg-white/10'
  },
  red: { 
    name: 'Red', 
    bg: 'bg-red-950/90', 
    border: 'border-red-500/20', 
    text: 'text-red-50', 
    subText: 'text-red-300', 
    activeText: 'text-white', 
    sliderTrack: 'bg-red-900/50', 
    sliderThumb: 'bg-red-200',
    playBtn: 'bg-red-100 text-red-900',
    swatch: 'bg-red-600',
    hoverBg: 'hover:bg-red-500/10',
    activeBg: 'bg-red-500/20'
  },
  green: { 
    name: 'Green', 
    bg: 'bg-emerald-950/90', 
    border: 'border-emerald-500/20', 
    text: 'text-emerald-50', 
    subText: 'text-emerald-300', 
    activeText: 'text-white', 
    sliderTrack: 'bg-emerald-900/50', 
    sliderThumb: 'bg-emerald-200',
    playBtn: 'bg-emerald-100 text-emerald-900',
    swatch: 'bg-emerald-600',
    hoverBg: 'hover:bg-emerald-500/10',
    activeBg: 'bg-emerald-500/20'
  },
  yellow: { 
    name: 'Yellow', 
    bg: 'bg-yellow-950/90', 
    border: 'border-yellow-500/20', 
    text: 'text-yellow-50', 
    subText: 'text-yellow-300', 
    activeText: 'text-white', 
    sliderTrack: 'bg-yellow-900/50', 
    sliderThumb: 'bg-yellow-200',
    playBtn: 'bg-yellow-100 text-yellow-900',
    swatch: 'bg-yellow-500',
    hoverBg: 'hover:bg-yellow-500/10',
    activeBg: 'bg-yellow-500/20'
  },
  white: { 
    name: 'White', 
    bg: 'bg-gray-100/90', 
    border: 'border-gray-300/50', 
    text: 'text-gray-900', 
    subText: 'text-gray-500', 
    activeText: 'text-black', 
    sliderTrack: 'bg-gray-300', 
    sliderThumb: 'bg-gray-600',
    playBtn: 'bg-gray-900 text-white',
    swatch: 'bg-white',
    hoverBg: 'hover:bg-black/5',
    activeBg: 'bg-black/5'
  },
  dark: { 
    name: 'Dark', 
    bg: 'bg-gray-900/95', 
    border: 'border-gray-700/50', 
    text: 'text-gray-100', 
    subText: 'text-gray-400', 
    activeText: 'text-white', 
    sliderTrack: 'bg-gray-700', 
    sliderThumb: 'bg-gray-400',
    playBtn: 'bg-white text-gray-900',
    swatch: 'bg-gray-800',
    hoverBg: 'hover:bg-white/5',
    activeBg: 'bg-white/10'
  },
};

const formatTime = (seconds: number) => {
  if (!seconds || isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// --- Helper Components ---

const MarqueeText: React.FC<{ text: string; className?: string; speed?: number }> = ({ text, className = "", speed = 10 }) => {
  return (
    <div className={`overflow-hidden whitespace-nowrap w-full ${className} relative`}>
        {/* We need a container that is wider than the parent to allow scrolling */}
        <div 
            className="inline-block"
            style={{
                animation: `marquee ${speed}s linear infinite`,
                paddingLeft: '100%' // Start from outside right
            }}
        >
            {text}
        </div>
        <style>{`
            @keyframes marquee {
                0% { transform: translateX(0); }
                100% { transform: translateX(-100%); }
            }
        `}</style>
    </div>
  );
};

const VerticalSlider: React.FC<{ 
    value: number; 
    onChange: (val: number) => void; 
    height?: string; 
    colorClass?: string;
    thumbColor?: string;
    isGradient?: boolean;
}> = ({ value, onChange, height = "h-32", colorClass = "bg-gray-800", thumbColor = "bg-white", isGradient = false }) => {
    const trackRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handlePointerEvents = (e: React.PointerEvent | PointerEvent) => {
        if (!trackRef.current) return;
        const rect = trackRef.current.getBoundingClientRect();
        // Calculate Y from bottom (since slider goes up)
        const y = e.clientY - rect.top;
        const heightPx = rect.height;
        // Clamp 0 to 1, inverted because Y grows downwards but slider fills upwards
        let newValue = 1 - (y / heightPx);
        newValue = Math.max(0, Math.min(1, newValue));
        onChange(newValue);
    };

    const onPointerDown = (e: React.PointerEvent) => {
        setIsDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        handlePointerEvents(e);
    };

    const onPointerMove = (e: React.PointerEvent) => {
        if (isDragging) handlePointerEvents(e);
    };

    const onPointerUp = (e: React.PointerEvent) => {
        setIsDragging(false);
        e.currentTarget.releasePointerCapture(e.pointerId);
    };

    return (
        <div 
            ref={trackRef}
            className={`${height} w-2 ${colorClass} rounded-full relative cursor-pointer group touch-none mx-auto`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
        >
             {/* Fill */}
            <div 
                className={`absolute bottom-0 left-0 w-full rounded-full pointer-events-none transition-all duration-75 ${isGradient ? 'bg-gradient-to-t from-purple-600 to-blue-400' : 'bg-current'}`}
                style={{ height: `${value * 100}%` }}
            />
            {/* Thumb (only visible on hover/drag for some visual feedback) */}
            <div 
                className={`absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full shadow-md pointer-events-none transition-opacity duration-200 ${thumbColor} ${isDragging ? 'opacity-100 scale-110' : 'opacity-0 group-hover:opacity-100'}`}
                style={{ bottom: `calc(${value * 100}% - 8px)` }}
            />
        </div>
    );
};

export const FloatingShutter: React.FC<FloatingShutterProps> = ({
  tracks,
  currentTrack,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  progress,
  onSeek,
  onAddMusic,
  onSelectTrack
}) => {
  // --- State ---
  const [position, setPosition] = useState<Position>({ 
    x: window.innerWidth - 100, 
    y: window.innerHeight / 2 - 40 
  });
  
  const [controlState, setControlState] = useState<ControlState>(ControlState.IDLE);
  const [settings, setSettings] = useState<ShutterSettings>(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isPlaylistOpen, setIsPlaylistOpen] = useState(false);
  
  // Local Volume State
  const [volume, setVolume] = useState(0.75);

  // Local seek state to allow smooth dragging without jumping
  const [isSeeking, setIsSeeking] = useState(false);
  const [localProgress, setLocalProgress] = useState(progress);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
      if (!isSeeking) {
          setLocalProgress(progress);
      }
  }, [progress, isSeeking]);

  // --- Refs ---
  const dragStartPos = useRef<Position | null>(null);
  const offsetRef = useRef<Position>({ x: 0, y: 0 });
  const buttonRef = useRef<HTMLDivElement>(null);
  const longPressTimer = useRef<number | null>(null);
  const isLongPressTriggered = useRef(false);

  // --- Theme ---
  const currentTheme = THEMES[settings.sidebarTheme] || THEMES.black;

  // --- Helpers ---
  const getButtonSize = () => 80 * settings.sizeScale;

  const handleSeek = (val: number) => {
      setLocalProgress(val);
      if (onSeek) onSeek(val);
  };

  // --- Drag & Interaction Logic ---
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.no-drag')) return;
    
    e.preventDefault();
    isLongPressTriggered.current = false;
    
    longPressTimer.current = window.setTimeout(() => {
        isLongPressTriggered.current = true;
        setControlState(ControlState.IDLE);
        setShowSettings(true);
    }, 600);

    setControlState(ControlState.DRAGGING);
    
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      offsetRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      dragStartPos.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (controlState === ControlState.DRAGGING) {
      e.preventDefault();
      
      const newX = e.clientX - offsetRef.current.x;
      const newY = e.clientY - offsetRef.current.y;

      if (dragStartPos.current) {
          const dist = Math.hypot(e.clientX - dragStartPos.current.x, e.clientY - dragStartPos.current.y);
          if (dist > 10) {
              if (longPressTimer.current) {
                  clearTimeout(longPressTimer.current);
                  longPressTimer.current = null;
              }
          }
      }

      if (isLongPressTriggered.current) return;

      const size = getButtonSize();
      const maxX = window.innerWidth - size;
      const maxY = window.innerHeight - size;

      setPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      });
    }
  }, [controlState, settings.sizeScale]);

  const handlePointerUp = useCallback((e: PointerEvent) => {
    if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
    }

    if (controlState === ControlState.DRAGGING) {
      if (isLongPressTriggered.current) {
          setControlState(ControlState.IDLE);
          return;
      }

      const dragEndPos = { x: e.clientX, y: e.clientY };
      const distance = dragStartPos.current 
        ? Math.hypot(dragEndPos.x - dragStartPos.current.x, dragEndPos.y - dragStartPos.current.y)
        : 0;

      if (distance < 5) {
         setIsSidebarOpen(prev => !prev);
         if (isSidebarOpen) {
           setIsPlaylistOpen(false); 
         }
      } else {
        if (settings.snapToEdges) {
            const size = getButtonSize();
            const centerX = position.x + size / 2;
            const screenCenter = window.innerWidth / 2;
            const targetX = centerX < screenCenter ? 0 : window.innerWidth - size;
            setPosition(prev => ({ ...prev, x: targetX }));
        }
      }
      
      setControlState(ControlState.IDLE);
    }
  }, [controlState, position.x, settings.snapToEdges, settings.sizeScale, isSidebarOpen]);

  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  useEffect(() => {
    const handleResize = () => {
       const size = getButtonSize();
       setPosition(prev => ({
         x: Math.min(prev.x, window.innerWidth - size),
         y: Math.min(prev.y, window.innerHeight - size)
       }));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [settings.sizeScale]);

  const updateSetting = <K extends keyof ShutterSettings>(key: K, value: ShutterSettings[K]) => {
      setSettings(prev => ({ ...prev, [key]: value }));
  };

  const baseSize = 80 * settings.sizeScale;
  const currentWidth = `${baseSize}px`;
  const currentHeight = `${baseSize}px`;
  const sizeClass = 'rounded-full';
  const shadowClass = 'shadow-xl shadow-black/40';
  const strokeWidth = 3 * settings.sizeScale;
  const scaledRadius = (baseSize / 2) - (strokeWidth / 2) - 1; 
  const circumference = 2 * Math.PI * scaledRadius;
  const strokeDashoffset = circumference - progress * circumference;
  const pulseClass = (settings.pulseAnimation && !isSidebarOpen && !isPlaying) ? 'animate-pulse' : '';

  return (
    <>
      {/* --- Settings Modal --- */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setShowSettings(false)}>
          <div className="w-full max-w-sm bg-gray-900 border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6 no-drag" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <div className="flex items-center gap-2 text-purple-400">
                <Settings size={20} />
                <h2 className="font-bold text-lg">Button Settings</h2>
              </div>
              <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            
            <div className="space-y-5 max-h-[60vh] overflow-y-auto no-scrollbar">
                <div className="space-y-3">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                        <Palette size={12} /> Appearance
                    </h3>
                    
                    {/* Theme Selector */}
                    <div className="space-y-2">
                        <span className="text-sm text-gray-300">Sidebar Theme</span>
                        <div className="flex gap-2 justify-between">
                            {Object.entries(THEMES).map(([key, theme]) => (
                                <button 
                                    key={key}
                                    onClick={() => updateSetting('sidebarTheme', key as any)}
                                    className={`w-8 h-8 rounded-full ${theme.swatch} border-2 transition-transform hover:scale-110 flex items-center justify-center ${settings.sidebarTheme === key ? 'border-purple-400 scale-110' : 'border-transparent'}`}
                                    title={theme.name}
                                >
                                    {settings.sidebarTheme === key && <Check size={14} className={key === 'white' ? 'text-black' : 'text-white'} />}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-300">Button Background</span>
                        <div className="flex items-center gap-2 bg-gray-800 p-1.5 rounded-full border border-gray-700">
                           <input 
                              type="color" 
                              value={settings.backgroundColor} 
                              onChange={(e) => updateSetting('backgroundColor', e.target.value)}
                              className="w-6 h-6 rounded-full overflow-hidden border-none outline-none cursor-pointer p-0 bg-transparent"
                           />
                        </div>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-300">Icon Color</span>
                         <div className="flex items-center gap-2 bg-gray-800 p-1.5 rounded-full border border-gray-700">
                           <input 
                              type="color" 
                              value={settings.iconColor} 
                              onChange={(e) => updateSetting('iconColor', e.target.value)}
                              className="w-6 h-6 rounded-full overflow-hidden border-none outline-none cursor-pointer p-0 bg-transparent"
                           />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-300">Opacity</span>
                            <span className="text-gray-500 font-mono">{Math.round(settings.opacity * 100)}%</span>
                        </div>
                        <input 
                            type="range" min="0.2" max="1.0" step="0.1"
                            value={settings.opacity} 
                            onChange={(e) => updateSetting('opacity', parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                    </div>
                     <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-300">Size Scale</span>
                            <span className="text-gray-500 font-mono">{settings.sizeScale}x</span>
                        </div>
                        <input 
                            type="range" min="0.5" max="1.5" step="0.1"
                            value={settings.sizeScale} 
                            onChange={(e) => updateSetting('sizeScale', parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                    </div>
                </div>
                <div className="space-y-3 pt-2 border-t border-white/5">
                     <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                        <Sliders size={12} /> Behavior
                    </h3>
                    <label className="flex justify-between items-center cursor-pointer group">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${settings.snapToEdges ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-800 text-gray-500'}`}>
                                <Zap size={16} />
                            </div>
                            <span className="text-sm font-medium text-gray-200">Snap to Edges</span>
                        </div>
                        <div className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${settings.snapToEdges ? 'bg-blue-500' : 'bg-gray-700'}`} onClick={() => updateSetting('snapToEdges', !settings.snapToEdges)}>
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${settings.snapToEdges ? 'translate-x-4' : ''}`}></div>
                        </div>
                    </label>
                    <label className="flex justify-between items-center cursor-pointer group">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${settings.pulseAnimation ? 'bg-pink-500/20 text-pink-400' : 'bg-gray-800 text-gray-500'}`}>
                                <Zap size={16} />
                            </div>
                            <span className="text-sm font-medium text-gray-200">Pulse Animation</span>
                        </div>
                         <div className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${settings.pulseAnimation ? 'bg-pink-500' : 'bg-gray-700'}`} onClick={() => updateSetting('pulseAnimation', !settings.pulseAnimation)}>
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${settings.pulseAnimation ? 'translate-x-4' : ''}`}></div>
                        </div>
                    </label>
                </div>
            </div>
             <div className="pt-4 border-t border-white/10">
                <button onClick={() => setShowSettings(false)} className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-medium transition-colors">
                    Done
                </button>
             </div>
          </div>
        </div>
      )}

      {/* --- Playlist Panel (Separate Sliding Panel) --- */}
      <div
        className={`fixed top-0 right-[65px] h-full w-[250px] backdrop-blur-2xl border-l shadow-2xl z-30 transform transition-transform duration-500 cubic-bezier(0.2, 0.8, 0.2, 1) flex flex-col rounded-l-[40px] overflow-hidden ${isSidebarOpen && isPlaylistOpen ? 'translate-x-0' : 'translate-x-[calc(100%+65px)]'} ${currentTheme.bg} ${currentTheme.border}`}
      >
        <div className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h4 className={`text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${currentTheme.subText}`}>
                    <ListMusic size={14} /> Queue
                </h4>
                <button 
                  onClick={() => fileInputRef.current?.click()} 
                  className={`p-1.5 rounded-full transition-colors hover:bg-white/10 ${currentTheme.activeText}`} 
                  title="Add Local Music"
                >
                  <Plus size={16} />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  multiple 
                  accept="audio/*" 
                  onChange={onAddMusic}
                />
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-2 custom-scrollbar pr-2">
                {tracks.map((track, idx) => (
                    <div key={`${track.id}-${idx}`} onClick={() => {
                        if (track.id !== currentTrack.id) onSelectTrack(idx);
                    }} className={`group flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${currentTheme.hoverBg} ${track.id === currentTrack.id ? currentTheme.activeBg : ''}`}>
                         <div className="relative flex-shrink-0">
                            <img src={track.coverUrl} className="w-10 h-10 rounded-lg object-cover" alt="mini" />
                             {track.id === currentTrack.id && (
                                 <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                                     <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
                                 </div>
                             )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className={`text-xs font-bold truncate ${track.id === currentTrack.id ? currentTheme.activeText : currentTheme.text}`}>{track.title}</p>
                            <p className={`text-[10px] truncate ${currentTheme.subText}`}>{track.artist}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* --- Main Sidebar (Edge Panel - 65px Width) --- */}
      <div 
        className={`fixed top-0 right-0 h-full w-[65px] backdrop-blur-3xl border-l shadow-[0_0_40px_rgba(0,0,0,0.5)] z-40 transform transition-transform duration-500 cubic-bezier(0.2, 0.8, 0.2, 1) flex flex-col items-center justify-between rounded-l-[40px] overflow-hidden py-4 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} ${currentTheme.bg} ${currentTheme.border}`}
      >
        
        {/* TOPSIDE: Playlist Button + Vertical Tracker */}
        <div className="flex flex-col items-center gap-4 w-full h-[42%] justify-start pt-2">
             <button 
                onClick={() => setIsPlaylistOpen(!isPlaylistOpen)}
                className={`p-2 rounded-full transition-all duration-300 flex-shrink-0 ${isPlaylistOpen ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30' : `${currentTheme.activeBg} ${currentTheme.subText} hover:${currentTheme.text} ${currentTheme.hoverBg}`}`}
             >
                <ListMusic size={20} />
            </button>
            
            {/* Tracker Container */}
            <div className="flex flex-col items-center gap-1 h-full w-full">
                {/* End Time (Top of bar) */}
                <span className={`text-[10px] font-mono font-bold flex-shrink-0 ${currentTheme.subText}`}>
                    {formatTime(currentTrack.duration)}
                </span>
                
                {/* Seek Bar */}
                <div className="h-full flex-1 w-full flex justify-center py-1">
                     <VerticalSlider 
                        value={localProgress} 
                        onChange={handleSeek} 
                        isGradient={true}
                        height="h-full"
                        colorClass={currentTheme.sliderTrack}
                        thumbColor={currentTheme.sliderThumb}
                     />
                </div>

                {/* Start Time (Bottom of bar) */}
                <span className={`text-[10px] font-mono font-bold flex-shrink-0 ${currentTheme.activeText}`}>
                    {formatTime(localProgress * currentTrack.duration)}
                </span>
            </div>
        </div>

        {/* CENTER: Marquee Info */}
        <div className="flex flex-col items-center justify-center w-full px-1 h-[16%] overflow-hidden">
             <MarqueeText text={currentTrack.title} className={`text-sm font-bold text-center ${currentTheme.text}`} speed={8} />
             <MarqueeText text={currentTrack.artist} className={`text-[10px] font-medium text-center mt-1 ${currentTheme.subText}`} speed={12} />
        </div>

        {/* DOWNSIDE: Playback & Volume */}
        <div className="flex flex-col items-center justify-end gap-3 w-full h-[42%] pb-2">
             {/* Playback Buttons */}
            <div className="flex flex-col items-center gap-2">
                <button onClick={onPrev} className={`${currentTheme.subText} hover:${currentTheme.text} transition-colors p-2 active:scale-90`}>
                    <SkipBack size={20} fill="currentColor" />
                </button>
                
                <button 
                    onClick={onTogglePlay} 
                    className={`w-12 h-12 flex items-center justify-center rounded-full hover:scale-105 active:scale-95 transition-all shadow-lg ${currentTheme.playBtn}`}
                >
                    {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
                </button>
                
                <button onClick={onNext} className={`${currentTheme.subText} hover:${currentTheme.text} transition-colors p-2 active:scale-90`}>
                    <SkipForward size={20} fill="currentColor" />
                </button>
            </div>

            {/* Volume Control */}
            <div className="flex flex-col items-center gap-1 w-full flex-1 justify-end">
                <div className="h-full max-h-[100px] w-full flex justify-center">
                    <VerticalSlider 
                        value={volume} 
                        onChange={setVolume} 
                        height="h-full"
                        colorClass={currentTheme.sliderTrack}
                        thumbColor={currentTheme.sliderThumb}
                    />
                </div>
                <div className={`mt-1 ${currentTheme.subText}`}>
                    {volume === 0 ? <VolumeX size={16} /> : volume < 0.5 ? <Volume1 size={16} /> : <Volume2 size={16} />}
                </div>
            </div>
        </div>

      </div>

      {/* --- The Floating Button (Main Trigger) --- */}
      <div
        ref={buttonRef}
        style={{ 
          left: position.x, 
          top: position.y,
          width: currentWidth,
          height: currentHeight,
          backgroundColor: settings.backgroundColor,
          opacity: settings.opacity,
          touchAction: 'none'
        }}
        className={`fixed z-50 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${sizeClass} ${shadowClass} backdrop-blur-md border border-white/10 overflow-hidden flex flex-col items-center justify-center cursor-move select-none ${pulseClass} hover:scale-105 active:scale-95`}
        onPointerDown={handlePointerDown}
      >
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg className="absolute w-full h-full -rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r={scaledRadius}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            <circle
              cx="50%"
              cy="50%"
              r={scaledRadius}
              stroke={settings.iconColor}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={`transition-all duration-500`}
            />
          </svg>
          <div 
            className={`relative rounded-full flex items-center justify-center border-2 transition-colors duration-300`}
            style={{
                width: `${baseSize * 0.7}px`,
                height: `${baseSize * 0.7}px`,
                borderColor: isSidebarOpen ? settings.iconColor : 'rgba(255,255,255,0.2)',
                backgroundColor: 'rgba(0,0,0,0.1)'
            }}
          >
            {isSidebarOpen ? (
                 <X
                    size={24 * settings.sizeScale}
                    style={{ color: settings.iconColor }}
                    className="transition-all duration-300"
                 />
            ) : (
                <Music 
                size={24 * settings.sizeScale} 
                style={{ color: settings.iconColor }}
                className={`transition-all duration-500 ${isPlaying ? 'scale-110' : 'scale-100'}`} 
                />
            )}
          </div>
        </div>
      </div>
      
      {isSidebarOpen && (
          <div className="fixed inset-0 z-30 bg-transparent" onClick={() => {
              setIsSidebarOpen(false);
              setIsPlaylistOpen(false);
          }}></div>
      )}
    </>
  );
};