import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, StickyNote, Trash2, Edit3, 
  Calendar, Check, X, FolderLock 
} from 'lucide-react';
import { SecureNote } from '../types';

interface NotesVaultProps {
  notes: SecureNote[];
  onAddNote: (note: SecureNote) => void;
  onUpdateNote: (note: SecureNote) => void;
  onDeleteNote: (id: string) => void;
}

const PRESET_COLORS = [
  '#3B82F6', // Cobalt Blue
  '#EF4444', // Scarlet Red
  '#10B981', // Emerald Green
  '#F59E0B', // Amber Gold
  '#8B5CF6', // Amethyst Purple
  '#EC4899', // Ruby Pink
];

export default function NotesVault({ notes, onAddNote, onUpdateNote, onDeleteNote }: NotesVaultProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [editingNote, setEditingNote] = useState<SecureNote | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // New Note state
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<SecureNote['category']>('Secret');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);

  const categories = ['All', 'Personal', 'Work', 'Secret', 'Finance'];

  const filteredNotes = notes.filter((note) => {
    const matchesSearch = 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || note.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleOpenEdit = (note: SecureNote) => {
    setEditingNote(note);
    setNewTitle(note.title);
    setNewContent(note.content);
    setNewCategory(note.category);
    setNewColor(note.color);
    setIsCreateOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingNote(null);
    setNewTitle('');
    setNewContent('');
    setNewCategory('Secret');
    setNewColor(PRESET_COLORS[0]);
    setIsCreateOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    if (editingNote) {
      // Update existing note
      const updated: SecureNote = {
        ...editingNote,
        title: newTitle,
        content: newContent,
        category: newCategory,
        color: newColor,
      };
      onUpdateNote(updated);
    } else {
      // Create new note
      const added: SecureNote = {
        id: `note-${Date.now()}`,
        title: newTitle,
        content: newContent,
        dateAdded: new Date().toISOString().split('T')[0],
        category: newCategory,
        color: newColor,
      };
      onAddNote(added);
    }

    setIsCreateOpen(false);
  };

  return (
    <div className="space-y-6" id="notes-vault">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <StickyNote className="w-5 h-5 text-cyan-400" />
            <span>Secure Notes</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Write down secret logs, passwords, backup keys, and personal thoughts safely
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-lg shadow-indigo-600/10 active:scale-95"
          id="btn-create-note"
        >
          <Plus className="w-4 h-4" />
          <span>New Private Note</span>
        </button>
      </div>

      {/* Search & Category filter */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search hidden notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#121422] border border-white/5 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all"
            id="search-notes"
          />
        </div>

        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                selectedCategory === cat
                  ? 'bg-indigo-600/10 border-indigo-500/30 text-white shadow-lg'
                  : 'bg-[#121422] hover:bg-[#16192D] border-white/5 text-gray-400'
              }`}
              id={`pill-cat-${cat.toLowerCase()}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Cards Display */}
      {filteredNotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-white/5 bg-[#121422]/20 rounded-3xl p-8">
          <FolderLock className="w-8 h-8 text-gray-500 mb-3" />
          <h3 className="text-xs font-semibold text-gray-300">No notes found</h3>
          <p className="text-[11px] text-gray-500 max-w-xs mt-1">
            {searchQuery || selectedCategory !== 'All' 
              ? 'Try clearing filters or adjusting your search queries' 
              : 'Add custom notes to encrypt them inside your private safe'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => (
            <motion.div
              key={note.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              whileHover={{ y: -3 }}
              className="bg-[#121422] hover:bg-[#16192D] border border-white/5 hover:border-white/10 rounded-2xl p-5 flex flex-col justify-between min-h-[170px] relative transition-all shadow-md group overflow-hidden"
              id={`note-card-${note.id}`}
            >
              {/* Left Color Indicator border */}
              <div 
                className="absolute left-0 top-0 bottom-0 w-1.5"
                style={{ backgroundColor: note.color }}
              />

              {/* Note Header Details */}
              <div className="space-y-2">
                <div className="flex justify-between items-start pl-2">
                  <span className="text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/5 text-gray-400 font-mono">
                    {note.category}
                  </span>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEdit(note)}
                      className="p-1.5 hover:bg-indigo-500/10 text-gray-400 hover:text-indigo-400 rounded-lg transition-colors"
                      title="Edit note"
                      id={`btn-edit-${note.id}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteNote(note.id)}
                      className="p-1.5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
                      title="Delete note"
                      id={`btn-del-note-${note.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-white pl-2 line-clamp-1 group-hover:text-indigo-300 transition-colors">
                  {note.title}
                </h3>
                <p className="text-xs text-gray-400 pl-2 line-clamp-3 whitespace-pre-wrap leading-relaxed">
                  {note.content}
                </p>
              </div>

              {/* Date added */}
              <div className="flex items-center gap-1 text-[9px] text-gray-500 font-mono mt-4 pl-2">
                <Calendar className="w-3 h-3" />
                <span>Added on {note.dateAdded}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Editor Modal Overlay */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-lg bg-[#121422] border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative"
              id="notes-editor-modal"
            >
              {/* Internal top glow line */}
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />

              <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#090A11]">
                <h3 className="text-sm font-semibold tracking-wide text-white">
                  {editingNote ? 'EDIT HIDDEN NOTE' : 'WRITE NEW SECURE NOTE'}
                </h3>
                <button
                  onClick={() => setIsCreateOpen(false)}
                  className="p-1.5 hover:bg-white/5 text-gray-400 hover:text-white rounded-lg transition-colors"
                  id="btn-close-editor"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-semibold tracking-wider text-gray-500">Note Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter confidential title..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-[#090A11] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 transition-all"
                    id="input-note-title"
                  />
                </div>

                {/* Category & Accent Color side by side */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Category */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-semibold tracking-wider text-gray-500">Category Tag</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as SecureNote['category'])}
                      className="w-full bg-[#090A11] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500/50 transition-all"
                      id="select-note-cat"
                    >
                      <option value="Secret">Secret 🔒</option>
                      <option value="Personal">Personal 👤</option>
                      <option value="Work">Work 💼</option>
                      <option value="Finance">Finance 💰</option>
                    </select>
                  </div>

                  {/* Accent Color selection */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-semibold tracking-wider text-gray-500">Accent Highlight</label>
                    <div className="flex gap-2 items-center h-[38px]">
                      {PRESET_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setNewColor(color)}
                          className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center transition-all cursor-pointer hover:scale-110"
                          style={{ backgroundColor: color }}
                          id={`btn-color-${color}`}
                        >
                          {newColor === color && <Check className="w-3.5 h-3.5 text-white stroke-[3px]" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Content Box */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-semibold tracking-wider text-gray-500">Secret Information</label>
                  <textarea
                    placeholder="Write your private message here..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    rows={6}
                    className="w-full bg-[#090A11] border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 transition-all resize-none font-sans leading-relaxed"
                    id="input-note-content"
                  />
                </div>

                {/* Save controls */}
                <div className="flex justify-end gap-2.5 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl text-xs font-semibold transition-all"
                    id="btn-cancel-note"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-all shadow-lg shadow-indigo-600/10"
                    id="btn-save-note"
                  >
                    {editingNote ? 'Save Updates' : 'Encrypt & Save'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
