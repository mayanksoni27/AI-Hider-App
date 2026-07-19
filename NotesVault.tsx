import React from 'react';
import { motion } from 'motion/react';
import { 
  Image, Video, Mic, FileText, StickyNote, Users, 
  Lock, KeyRound, HardDrive, ShieldCheck, Activity, ChevronRight 
} from 'lucide-react';
import { SecureItem, SecureNote, SecureContact } from '../types';

interface DashboardProps {
  items: SecureItem[];
  notes: SecureNote[];
  contacts: SecureContact[];
  onNavigate: (section: string) => void;
  isDecoy: boolean;
  onLock: () => void;
}

export default function Dashboard({ items, notes, contacts, onNavigate, isDecoy, onLock }: DashboardProps) {
  // Count items by category
  const photoCount = items.filter(i => i.category === 'photo').length;
  const videoCount = items.filter(i => i.category === 'video').length;
  const audioCount = items.filter(i => i.category === 'audio').length;
  const fileCount = items.filter(i => i.category === 'file').length;
  const noteCount = notes.length;
  const contactCount = contacts.length;

  const totalItems = items.length + notes.length + contacts.length;

  // Calculate simulated storage size
  // Let's assume some size multipliers
  const simulatedSizeMB = (
    (photoCount * 0.4) + 
    (videoCount * 2.8) + 
    (audioCount * 4.2) + 
    (fileCount * 0.8) + 
    (noteCount * 0.002) + 
    (contactCount * 0.005)
  ).toFixed(1);

  const storagePercentage = Math.min(Math.round((parseFloat(simulatedSizeMB) / 100) * 100), 100);

  const categories = [
    {
      id: 'photos',
      name: 'Secret Photos',
      icon: Image,
      count: photoCount,
      color: 'from-blue-500/20 to-indigo-500/10',
      textColor: 'text-blue-400',
      description: 'Encrypted images & screenshots'
    },
    {
      id: 'videos',
      name: 'Hidden Videos',
      icon: Video,
      count: videoCount,
      color: 'from-purple-500/20 to-pink-500/10',
      textColor: 'text-purple-400',
      description: 'Private recordings & clips'
    },
    {
      id: 'audio',
      name: 'Secure Audio',
      icon: Mic,
      count: audioCount,
      color: 'from-emerald-500/20 to-teal-500/10',
      textColor: 'text-emerald-400',
      description: 'Hidden recordings & songs'
    },
    {
      id: 'files',
      name: 'Safe Files',
      icon: FileText,
      count: fileCount,
      color: 'from-amber-500/20 to-orange-500/10',
      textColor: 'text-amber-400',
      description: 'Sensitive PDFs, TXTs & documents'
    },
    {
      id: 'notes',
      name: 'Secure Notes',
      icon: StickyNote,
      count: noteCount,
      color: 'from-cyan-500/20 to-blue-500/10',
      textColor: 'text-cyan-400',
      description: 'Passwords, diaries & journals'
    },
    {
      id: 'contacts',
      name: 'Secret Contacts',
      icon: Users,
      count: contactCount,
      color: 'from-rose-500/20 to-red-500/10',
      textColor: 'text-rose-400',
      description: 'VIP lists & burner contacts'
    }
  ];

  return (
    <div className="space-y-6" id="dashboard-view">
      {/* Decoy Mode Banner */}
      {isDecoy && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-500/15 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between shadow-lg shadow-amber-500/5"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 rounded-xl text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-amber-400">Decoy Safe Activated</h3>
              <p className="text-xs text-amber-500/80">Showing dummy files. Private data is completely hidden.</p>
            </div>
          </div>
          <button 
            onClick={onLock}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
            id="btn-lock-decoy"
          >
            <Lock className="w-3 h-3" /> Lock
          </button>
        </motion.div>
      )}

      {/* Main Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Storage Widget Card */}
        <div className="md:col-span-2 bg-[#121422] border border-white/5 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Safehouse Capacity</span>
              <h2 className="text-2xl font-semibold tracking-tight text-white flex items-baseline gap-1">
                {simulatedSizeMB} <span className="text-sm font-normal text-gray-500">MB Used</span>
              </h2>
            </div>
            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/10">
              <HardDrive className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-xs text-gray-400">
              <span>Encrypted Storage Space</span>
              <span className="font-mono">{storagePercentage}%</span>
            </div>
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${storagePercentage}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="bg-gradient-to-r from-indigo-500 to-blue-400 h-full rounded-full"
              />
            </div>
            <div className="flex justify-between text-[10px] text-gray-500 pt-1">
              <span>0 MB</span>
              <span>100 MB Limit (Simulated Safe)</span>
            </div>
          </div>
        </div>

        {/* Security Overview Card */}
        <div className="bg-[#121422] border border-white/5 rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden shadow-xl">
          <div className="absolute bottom-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />

          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Encryption Status</span>
              <h2 className="text-lg font-semibold tracking-tight text-emerald-400 flex items-center gap-1.5 mt-1">
                <ShieldCheck className="w-5 h-5 text-emerald-400 animate-pulse" /> Active Guard
              </h2>
            </div>
            <button 
              onClick={onLock}
              className="p-2 hover:bg-red-500/10 border border-white/5 hover:border-red-500/20 rounded-xl text-gray-400 hover:text-red-400 transition-all"
              title="Lock Vault Now"
              id="btn-lock-dash"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
              <span>Decoy Mode: </span>
              <span className="text-white font-mono bg-white/5 px-1.5 py-0.5 rounded text-[10px]">Ready</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
              <span>Total Vault Items: </span>
              <span className="text-indigo-300 font-semibold">{totalItems}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Bento Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest pl-1">Vault Categories</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat, idx) => {
            const IconComponent = cat.icon;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.05 }}
                whileHover={{ y: -4, transition: { duration: 0.15 } }}
                onClick={() => onNavigate(cat.id)}
                className="group cursor-pointer bg-[#121422] hover:bg-[#16192D] border border-white/5 hover:border-indigo-500/20 rounded-3xl p-5 flex flex-col justify-between min-h-[140px] relative transition-all shadow-md hover:shadow-indigo-500/5 overflow-hidden"
                id={`cat-card-${cat.id}`}
              >
                {/* Background ambient glowing gradient inside category */}
                <div className={`absolute top-[-30%] right-[-10%] w-24 h-24 rounded-full bg-gradient-to-br ${cat.color} blur-xl pointer-events-none group-hover:scale-110 transition-transform duration-300`} />

                <div className="flex justify-between items-start">
                  <div className={`p-3 rounded-2xl bg-gradient-to-br ${cat.color} ${cat.textColor} border border-white/5`}>
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-xl text-xs font-mono font-medium text-gray-300 group-hover:text-indigo-300 group-hover:bg-indigo-500/10 transition-all">
                    <span>{cat.count}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-gray-100 group-hover:text-white transition-colors">{cat.name}</h4>
                  <p className="text-xs text-gray-500 mt-1">{cat.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
