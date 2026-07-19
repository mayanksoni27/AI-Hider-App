import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, Mic, Trash2, Play, Pause, 
  Volume2, VolumeX, Disc, SkipForward, SkipBack 
} from 'lucide-react';
import { SecureItem } from '../types';

interface AudioVaultProps {
  items: SecureItem[];
  onAddItem: (item: SecureItem) => void;
  onDeleteItem: (id: string) => void;
}

export default function AudioVault({ items, onAddItem, onDeleteItem }: AudioVaultProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTrack, setCurrentTrack] = useState<SecureItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [uploading, setUploading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const audioItems = items.filter(
    (item) =>
      item.category === 'audio' &&
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Initialize browser audio object when track changes
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    if (currentTrack) {
      audioRef.current.src = currentTrack.url;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          console.error('Audio playback failed', err);
          setIsPlaying(false);
        });
      }
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }

    // Handlers
    const onTimeUpdate = () => {
      if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
    };

    const onLoadedMetadata = () => {
      if (audioRef.current) setDuration(audioRef.current.duration || 0);
    };

    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      handleNextTrack();
    };

    const audio = audioRef.current;
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, [currentTrack]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (!currentTrack && audioItems.length > 0) {
      setCurrentTrack(audioItems[0]);
      setIsPlaying(true);
      return;
    }

    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch(() => setIsPlaying(false));
        setIsPlaying(true);
      }
    }
  };

  // Adjust current time on slider drag
  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  // Skip Forward/Backward
  const handleNextTrack = () => {
    if (audioItems.length === 0 || !currentTrack) return;
    const currentIndex = audioItems.findIndex((item) => item.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % audioItems.length;
    setCurrentTrack(audioItems[nextIndex]);
    setIsPlaying(true);
  };

  const handlePrevTrack = () => {
    if (audioItems.length === 0 || !currentTrack) return;
    const currentIndex = audioItems.findIndex((item) => item.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + audioItems.length) % audioItems.length;
    setCurrentTrack(audioItems[prevIndex]);
    setIsPlaying(true);
  };

  // Volume control
  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // File Upload Logic
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const reader = new FileReader();
    reader.onload = () => {
      const newItem: SecureItem = {
        id: `audio-${Date.now()}`,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        dateAdded: new Date().toISOString().split('T')[0],
        category: 'audio',
        url: reader.result as string,
        mimeType: file.type,
      };

      onAddItem(newItem);
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };

    reader.onerror = () => {
      console.error('Audio file reading failed');
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  // Format time (e.g. 154 -> "2:34")
  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  return (
    <div className="space-y-6" id="audio-vault">
      {/* Header with actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Mic className="w-5 h-5 text-emerald-400" />
            <span>Secure Audio</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Hide voice notes, private phone calls & audio documents
          </p>
        </div>

        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="audio/*"
            className="hidden"
          />
          <button
            onClick={triggerUpload}
            disabled={uploading}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-lg shadow-indigo-600/10 active:scale-95"
            id="btn-upload-audio"
          >
            {uploading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>Import Audio</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Track List & Gorgeous Integrated Player */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Track List (Left side) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search hidden audios..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#121422] border border-white/5 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all"
              id="search-audio"
            />
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
            {audioItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-white/5 bg-[#121422]/20 rounded-3xl p-6">
                <Mic className="w-8 h-8 text-gray-500 mb-3" />
                <h3 className="text-xs font-semibold text-gray-300">No audio files hidden</h3>
                <p className="text-[11px] text-gray-500 max-w-xs mt-1">
                  Import call recordings, private music, or secret audio.
                </p>
              </div>
            ) : (
              audioItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setCurrentTrack(item);
                    setIsPlaying(true);
                  }}
                  className={`group flex items-center justify-between p-3.5 rounded-2xl cursor-pointer border transition-all ${
                    currentTrack?.id === item.id
                      ? 'bg-indigo-600/10 border-indigo-500/30 text-white'
                      : 'bg-[#121422] hover:bg-[#16192D] border-white/5 text-gray-300'
                  }`}
                  id={`audio-item-${item.id}`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                      currentTrack?.id === item.id 
                        ? 'bg-indigo-500/20 text-indigo-400' 
                        : 'bg-white/5 text-gray-400 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-all'
                    }`}>
                      {currentTrack?.id === item.id && isPlaying ? (
                        <span className="flex gap-0.5 items-end h-4 w-4">
                          <span className="w-0.5 h-3 bg-current animate-bounce duration-500" />
                          <span className="w-0.5 h-4 bg-current animate-bounce duration-700" />
                          <span className="w-0.5 h-2 bg-current animate-bounce duration-300" />
                        </span>
                      ) : (
                        <Play className="w-4 h-4 fill-current" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate pr-2">{item.name}</p>
                      <div className="flex gap-2 text-[9px] text-gray-500 font-mono mt-0.5">
                        <span>{item.size}</span>
                        <span>•</span>
                        <span>{item.dateAdded}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (currentTrack?.id === item.id) {
                        setCurrentTrack(null);
                        setIsPlaying(false);
                      }
                      onDeleteItem(item.id);
                    }}
                    className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-xl text-gray-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
                    title="Delete item"
                    id={`btn-audio-del-${item.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Audio Player Card (Right side) */}
        <div className="lg:col-span-5">
          <div className="bg-[#121422] border border-white/5 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden shadow-xl min-h-[380px]">
            <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

            {/* Disk and wave display */}
            <div className="flex flex-col items-center justify-center flex-1 py-4">
              <motion.div
                animate={isPlaying ? { rotate: 360 } : {}}
                transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                className={`w-32 h-32 rounded-full border-4 border-[#090A11] flex items-center justify-center shadow-2xl relative ${
                  isPlaying ? 'text-emerald-400' : 'text-gray-600'
                }`}
                style={{
                  background: 'radial-gradient(circle, #1E2135 40%, #121422 100%)',
                }}
              >
                <Disc className="w-16 h-16 opacity-80" />
                {/* Central pin hole */}
                <div className="absolute w-4 h-4 bg-[#090A11] rounded-full border border-white/5" />
              </motion.div>

              {/* Glowing Soundwave bars when playing */}
              <div className="flex items-center gap-1.5 h-6 mt-6">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <motion.div
                    key={idx}
                    animate={
                      isPlaying
                        ? { height: [4, 20, 4] }
                        : { height: 4 }
                    }
                    transition={{
                      repeat: Infinity,
                      duration: 0.6 + idx * 0.1,
                      ease: 'easeInOut',
                    }}
                    className={`w-1 rounded-full ${
                      isPlaying ? 'bg-emerald-400' : 'bg-gray-700'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Track Info */}
            <div className="space-y-4">
              <div className="text-center">
                <h4 className="text-sm font-bold text-white truncate max-w-full px-4">
                  {currentTrack ? currentTrack.name : 'No track loaded'}
                </h4>
                <p className="text-[10px] text-gray-500 font-mono mt-1">
                  {currentTrack ? `IMPORTED SECRET SAFE • ${currentTrack.size}` : 'SELECT AN AUDIO FILE TO START'}
                </p>
              </div>

              {/* Progress Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleProgressChange}
                  className="w-full accent-emerald-400 h-1 bg-white/10 rounded-lg cursor-pointer focus:outline-none"
                />
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between px-2">
                <button
                  onClick={toggleMute}
                  className="p-2.5 hover:bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors"
                  title={isMuted ? 'Unmute' : 'Mute'}
                  id="btn-player-mute"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <div className="flex items-center gap-4">
                  <button
                    onClick={handlePrevTrack}
                    className="p-2.5 hover:bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors"
                    id="btn-player-prev"
                  >
                    <SkipBack className="w-5 h-5" />
                  </button>

                  <button
                    onClick={togglePlay}
                    className="p-4 bg-emerald-500 hover:bg-emerald-400 text-black rounded-full shadow-lg shadow-emerald-500/10 active:scale-95 transition-all"
                    id="btn-player-play"
                  >
                    {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                  </button>

                  <button
                    onClick={handleNextTrack}
                    className="p-2.5 hover:bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors"
                    id="btn-player-next"
                  >
                    <SkipForward className="w-5 h-5" />
                  </button>
                </div>

                <div className="w-9" /> {/* Spacer */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
