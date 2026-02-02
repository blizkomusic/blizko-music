import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music } from 'lucide-react';
import { trpc } from '@/lib/trpc';

type Category = 'XXX' | 'БРОСЬ' | 'Демки';

interface Track {
  id: number;
  title: string;
  artist: string;
  duration: number;
  category: Category;
  coverUrl?: string | null;
}

const CATEGORY_LABELS: Record<Category, string> = {
  'XXX': 'XXX',
  'БРОСЬ': 'БРОСЬ',
  'Демки': 'Демки'
};

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentCategory, setCurrentCategory] = useState<Category>('XXX');
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  // Fetch tracks for current category
  const { data: categoryTracks = [], isLoading } = trpc.tracks.getByCategory.useQuery(
    currentCategory,
    { enabled: !!currentCategory }
  );

  const currentTrack = categoryTracks[currentTrackIndex];

  // Update audio source when track changes
  useEffect(() => {
    if (currentTrack && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = `/api/audio/stream/${currentTrack.id}`;
      // Wait for source to load before playing
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            if (err.name !== 'AbortError') {
              console.error('Play error:', err);
            }
          });
        }
      }
    }
  }, [currentTrack?.id, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      if (currentTrackIndex < categoryTracks.length - 1) {
        setCurrentTrackIndex(currentTrackIndex + 1);
      } else {
        setCurrentTrackIndex(0);
        setIsPlaying(false);
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrackIndex, categoryTracks.length]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => {
          if (e.name !== 'AbortError') {
            console.error('Play error:', e);
          }
        });
      }
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handlePrevious = () => {
    if (currentTrackIndex > 0) {
      setCurrentTrackIndex(currentTrackIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentTrackIndex < categoryTracks.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (audioRef.current && !isNaN(newTime)) {
      try {
        audioRef.current.currentTime = newTime;
        setCurrentTime(newTime);
      } catch (err) {
        console.error('Seek error:', err);
      }
    }
  };

  const formatTime = (time: number) => {
    if (!time || isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative">
      {/* Scanline effect */}
      <div className="fixed inset-0 pointer-events-none opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,.03) 2px, rgba(255,255,255,.03) 4px)',
          animation: 'scan 8s linear infinite'
        }} />
      </div>

      <audio ref={audioRef} crossOrigin="anonymous" />
      
      {/* Main container */}
      <div className="relative z-10 flex flex-col h-screen w-screen md:max-w-md md:mx-auto">
        {/* Header */}
        <div className="px-3 pt-4 pb-3 border-b border-cyan-500/30">
          <h1 className="text-xl md:text-2xl font-black tracking-wider" style={{
            textShadow: '0 0 10px rgba(0,255,255,0.5), 2px 2px 0 rgba(255,0,255,0.3)'
          }}>
            ▌▌ BLIZKO MUSIC ▌▌
          </h1>
          <p className="text-xs text-cyan-400/70 mt-0.5 font-mono">
            &gt; SYSTEM INITIALIZED
          </p>
        </div>

        {/* Album Cover */}
        <div className="flex-1 flex items-center justify-center px-3 py-6 min-h-0">
          <div className="relative w-full aspect-square max-w-xs max-h-72 md:max-h-96">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 to-magenta-900/20 rounded-lg border-2 border-cyan-500/50 overflow-hidden">
              {currentTrack?.coverUrl ? (
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cyan-950 to-magenta-950">
                  <Music className="w-20 h-20 text-cyan-400/50" />
                </div>
              )}
              {/* Glitch lines */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/3 left-0 right-0 h-1 bg-magenta-500/30 blur-sm" />
                <div className="absolute top-2/3 left-0 right-0 h-1 bg-cyan-500/30 blur-sm" />
              </div>
            </div>
          </div>
        </div>

        {/* Track Info */}
        <div className="px-4 py-4 text-center border-t border-cyan-500/30">
          <h2 className="text-lg font-bold text-white truncate" style={{
            textShadow: '0 0 8px rgba(0,255,255,0.4)'
          }}>
            {currentTrack?.title || 'NO TRACK'}
          </h2>
          <p className="text-sm text-cyan-400/70 font-mono mt-1">
            {currentTrack?.artist || 'UNKNOWN ARTIST'}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="px-4 py-3 border-t border-cyan-500/30">
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-cyan-900/50 rounded-full appearance-none cursor-pointer accent-cyan-500"
            style={{
              background: `linear-gradient(to right, rgb(0, 255, 255) 0%, rgb(0, 255, 255) ${(currentTime / duration) * 100 || 0}%, rgb(15, 23, 42) ${(currentTime / duration) * 100 || 0}%, rgb(15, 23, 42) 100%)`
            }}
          />
          <div className="flex justify-between text-xs text-cyan-400/70 font-mono mt-2">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="px-4 py-6 border-t border-cyan-500/30 space-y-4">
          {/* Playback controls */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={handlePrevious}
              disabled={currentTrackIndex === 0}
              className="p-3 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-cyan-500/30"
            >
              <SkipBack className="w-5 h-5 text-cyan-400" />
            </button>

            <button
              onClick={togglePlay}
              className="p-4 rounded-lg bg-gradient-to-br from-cyan-500 to-magenta-500 hover:from-cyan-400 hover:to-magenta-400 transition-all shadow-lg shadow-cyan-500/50"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-black" />
              ) : (
                <Play className="w-6 h-6 text-black ml-1" />
              )}
            </button>

            <button
              onClick={handleNext}
              disabled={currentTrackIndex === categoryTracks.length - 1}
              className="p-3 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-cyan-500/30"
            >
              <SkipForward className="w-5 h-5 text-cyan-400" />
            </button>
          </div>

          {/* Volume control */}
          <div className="flex items-center gap-3 px-2">
            <Volume2 className="w-4 h-4 text-cyan-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="flex-1 h-1 bg-cyan-900/50 rounded-full appearance-none cursor-pointer accent-magenta-500"
            />
          </div>
        </div>

        {/* Category tabs */}
        <div className="px-2 py-3 border-t border-cyan-500/30 space-y-2 overflow-y-auto flex-1 min-h-0">
          <p className="text-xs text-cyan-400/70 font-mono px-2">
            &gt; SELECT CATEGORY
          </p>
          <div className="grid grid-cols-3 md:grid-cols-2 gap-2">
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setCurrentCategory(key as Category);
                  setCurrentTrackIndex(0);
                  setCurrentTime(0);
                }}
                className={`py-2 px-3 rounded text-xs font-bold transition-all border ${
                  currentCategory === key
                    ? 'bg-cyan-500/30 border-cyan-400 text-cyan-300 shadow-lg shadow-cyan-500/30'
                    : 'bg-cyan-500/5 border-cyan-500/20 text-cyan-400/70 hover:bg-cyan-500/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Track list */}
          <div className="mt-4 space-y-1">
            <p className="text-xs text-cyan-400/70 font-mono px-2">
              &gt; TRACK LIST ({categoryTracks.length})
            </p>
            <div className="space-y-1 max-h-32 md:max-h-40 overflow-y-auto">
              {isLoading ? (
                <p className="text-xs text-cyan-400/50 px-2">Loading tracks...</p>
              ) : categoryTracks.length === 0 ? (
                <p className="text-xs text-cyan-400/50 px-2">No tracks found</p>
              ) : (
                categoryTracks.map((track: Track, index: number) => (
                  <button
                    key={track.id}
                    onClick={() => {
                      setCurrentTrackIndex(index);
                      setCurrentTime(0);
                      setIsPlaying(true);
                    }}
                    className={`w-full text-left py-2 px-3 rounded text-xs transition-all border ${
                      index === currentTrackIndex
                        ? 'bg-magenta-500/30 border-magenta-400 text-magenta-300'
                        : 'bg-cyan-500/5 border-cyan-500/10 text-cyan-400/70 hover:bg-cyan-500/10'
                    }`}
                  >
                    <div className="truncate">{track.title}</div>
                    <div className="text-cyan-500/50 text-xs">{formatTime(track.duration)}</div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-cyan-500/30 text-center">
          <p className="text-xs text-cyan-400/50 font-mono">
            [ERROR_CODE: MUSIC_SYSTEM_ONLINE]
          </p>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          100% { transform: translateY(10px); }
        }
      `}</style>
    </div>
  );
}
