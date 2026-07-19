import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, Image as ImageIcon, Video as VideoIcon, 
  Trash2, X, Play, ZoomIn, Calendar, HardDrive, Download 
} from 'lucide-react';
import { SecureItem } from '../types';

interface MediaGalleryProps {
  type: 'photo' | 'video';
  items: SecureItem[];
  onAddItem: (item: SecureItem) => void;
  onDeleteItem: (id: string) => void;
}

export default function MediaGallery({ type, items, onAddItem, onDeleteItem }: MediaGalleryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMedia, setActiveMedia] = useState<SecureItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter items based on category and search
  const filteredItems = items.filter(
    (item) =>
      item.category === type &&
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // File Upload Logic using FileReader to convert to Base64
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const reader = new FileReader();
    reader.onload = () => {
      // Create secure item
      const newItem: SecureItem = {
        id: `media-${Date.now()}`,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        dateAdded: new Date().toISOString().split('T')[0],
        category: type,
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
      console.error('File reading failed');
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6" id={`gallery-${type}`}>
      {/* Header with action buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            {type === 'photo' ? (
              <>
                <ImageIcon className="w-5 h-5 text-indigo-400" />
                <span>Private Photos</span>
              </>
            ) : (
              <>
                <VideoIcon className="w-5 h-5 text-purple-400" />
                <span>Secure Videos</span>
              </>
            )}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {type === 'photo' ? 'Store and view confidential images' : 'Secure and play private video files'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept={type === 'photo' ? 'image/*' : 'video/*'}
            className="hidden"
          />

          <button
            onClick={triggerUpload}
            disabled={uploading}
            className={`px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-lg shadow-indigo-600/10 active:scale-95`}
            id={`btn-upload-${type}`}
          >
            {uploading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>Import {type === 'photo' ? 'Photo' : 'Video'}</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder={`Search hidden ${type === 'photo' ? 'photos' : 'videos'}...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#121422] border border-white/5 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all"
          id={`search-media-${type}`}
        />
      </div>

      {/* Grid List */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-white/5 bg-[#121422]/20 rounded-3xl p-8">
          <div className="p-4 bg-white/5 rounded-full text-gray-500 mb-4">
            {type === 'photo' ? <ImageIcon className="w-8 h-8" /> : <VideoIcon className="w-8 h-8" />}
          </div>
          <h3 className="text-sm font-semibold text-gray-300">No {type === 'photo' ? 'photos' : 'videos'} found</h3>
          <p className="text-xs text-gray-500 max-w-xs mt-1">
            {searchQuery ? 'Try adjusting your search keywords' : `Import files to hide them safely inside the secure vault`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ y: -4 }}
              className="group relative bg-[#121422] border border-white/5 hover:border-indigo-500/20 rounded-2xl overflow-hidden aspect-square cursor-pointer transition-all shadow-md"
              onClick={() => setActiveMedia(item)}
              id={`media-item-${item.id}`}
            >
              {/* Media Thumbnail */}
              {type === 'photo' ? (
                <img
                  src={item.url}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full relative bg-[#090A11] flex items-center justify-center">
                  {/* Real video tag for previewing or neat overlay if not working */}
                  <div className="absolute inset-0 bg-[#090A11] flex items-center justify-center">
                    <Play className="w-10 h-10 text-white/80 bg-purple-600/80 p-2.5 rounded-full shadow-lg group-hover:scale-110 transition-transform" />
                  </div>
                  {/* Subtle video tag preview playing on mute hover */}
                  <video
                    src={item.url}
                    className="w-full h-full object-cover opacity-30 group-hover:opacity-60 transition-opacity"
                    muted
                    loop
                    playsInline
                  />
                </div>
              )}

              {/* Hover overlay details */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                <p className="text-[11px] font-medium text-white truncate max-w-full">
                  {item.name}
                </p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[9px] text-gray-400 font-mono">{item.size}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteItem(item.id);
                    }}
                    className="p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded-lg text-gray-400 transition-all"
                    title="Delete item"
                    id={`btn-del-${item.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between"
            id="media-lightbox"
          >
            {/* Top Bar of Lightbox */}
            <div className="p-4 bg-gradient-to-b from-black/60 to-transparent flex items-center justify-between text-white">
              <div className="max-w-[70%]">
                <h4 className="text-xs font-semibold truncate">{activeMedia.name}</h4>
                <p className="text-[10px] text-gray-400 flex items-center gap-1.5 mt-0.5 font-mono">
                  <span className="flex items-center gap-0.5"><Calendar className="w-3 h-3" /> {activeMedia.dateAdded}</span>
                  <span>•</span>
                  <span className="flex items-center gap-0.5"><HardDrive className="w-3 h-3" /> {activeMedia.size}</span>
                </p>
              </div>

              <div className="flex items-center gap-1">
                {/* Download / Export Button */}
                <a
                  href={activeMedia.url}
                  download={activeMedia.name}
                  className="p-2 hover:bg-white/10 rounded-xl text-gray-300 hover:text-white transition-colors"
                  title="Export / Download File"
                  id="btn-lightbox-download"
                >
                  <Download className="w-4.5 h-4.5" />
                </a>

                {/* Delete in lightbox */}
                <button
                  onClick={() => {
                    onDeleteItem(activeMedia.id);
                    setActiveMedia(null);
                  }}
                  className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-xl text-gray-300 transition-colors"
                  title="Delete File"
                  id="btn-lightbox-del"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>

                {/* Close Button */}
                <button
                  onClick={() => setActiveMedia(null)}
                  className="p-2 hover:bg-white/10 rounded-xl text-gray-300 hover:text-white transition-colors ml-1"
                  title="Close Preview"
                  id="btn-lightbox-close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Lightbox Media Container */}
            <div className="flex-1 flex items-center justify-center p-4">
              {activeMedia.category === 'photo' ? (
                <motion.img
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  src={activeMedia.url}
                  alt={activeMedia.name}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] max-w-full rounded-lg shadow-2xl object-contain border border-white/5"
                />
              ) : (
                <div className="w-full max-w-3xl rounded-2xl overflow-hidden bg-black border border-white/5 shadow-2xl">
                  <video
                    src={activeMedia.url}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-auto max-h-[70vh] mx-auto"
                  />
                </div>
              )}
            </div>

            {/* Bottom Safe Notification */}
            <div className="p-4 text-center text-[10px] text-gray-500 font-mono tracking-wider bg-gradient-to-t from-black/60 to-transparent">
              SECURED CLIENT SIDE STORAGE • PRIVATE TO LOCAL MACHINE
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
