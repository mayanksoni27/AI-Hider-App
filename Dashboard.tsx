import { VaultState, SecureItem, SecureNote, SecureContact, VaultSettings } from '../types';

const STORAGE_KEY = 'secure_vault_state_v1';

const DEFAULT_SETTINGS: VaultSettings = {
  pin: '1234',
  decoyPin: '0000',
  securityQuestion: 'What is your secret hobby?',
  securityAnswer: 'coding',
  theme: 'liquid-glass',
  isCalculatorDecoy: true,
  highRefreshRate: true,
  dynamicTheme: true,
  blurSensitiveContent: false,
  hapticFeedback: true,
};

// Beautiful default photos/audio/notes to make the app gorgeous out-of-the-box
const INITIAL_NOTES: SecureNote[] = [
  {
    id: 'note-1',
    title: 'Secret WiFi Password',
    content: 'Home network password: super-secret-password-999.\nGuest network: guest-pass-123.',
    dateAdded: '2026-07-18',
    category: 'Secret',
    color: '#EF4444',
  },
  {
    id: 'note-2',
    title: 'Investment Idea',
    content: 'Look into decentralized computer storage and privacy-focused local tools.',
    dateAdded: '2026-07-19',
    category: 'Finance',
    color: '#10B981',
  },
  {
    id: 'note-3',
    title: 'Journal Entry: The Hideout',
    content: 'It is essential to keep a personal sanctuary. This vault is designed to hold everything close to my heart, away from prying eyes.',
    dateAdded: '2026-07-19',
    category: 'Personal',
    color: '#3B82F6',
  }
];

const INITIAL_CONTACTS: SecureContact[] = [
  {
    id: 'contact-1',
    name: 'Mr. X (Confidential)',
    phone: '+1 (555) 019-2834',
    email: 'mrx@secure-layer.net',
    notes: 'Only call after midnight using burner number. High priority contact.',
    avatar: 'bg-indigo-600',
  },
  {
    id: 'contact-2',
    name: 'Private Bank Manager',
    phone: '+41 44 234 5678',
    email: 'advisor@swiss-vault.ch',
    notes: 'Contact for offshore accounts and premium safe boxes.',
    avatar: 'bg-emerald-600',
  }
];

// Elegant background templates
const INITIAL_ITEMS: SecureItem[] = [
  {
    id: 'photo-1',
    name: 'Aesthetic Cyberpunk City.jpg',
    size: '184 KB',
    dateAdded: '2026-07-18',
    category: 'photo',
    url: 'https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?w=600&auto=format&fit=crop&q=80',
    mimeType: 'image/jpeg'
  },
  {
    id: 'photo-2',
    name: 'Neon Rain Safehouse.jpg',
    size: '245 KB',
    dateAdded: '2026-07-19',
    category: 'photo',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    mimeType: 'image/jpeg'
  },
  {
    id: 'video-1',
    name: 'Cyberpunk Drone Scan.mp4',
    size: '1.2 MB',
    dateAdded: '2026-07-19',
    category: 'video',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-grid-of-neon-lights-12897-large.mp4',
    mimeType: 'video/mp4'
  },
  {
    id: 'audio-1',
    name: 'Synthwave Lo-fi Beats.mp3',
    size: '3.4 MB',
    dateAdded: '2026-07-19',
    category: 'audio',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    mimeType: 'audio/mpeg'
  }
];

export function getInitialState(): VaultState {
  if (typeof window === 'undefined') {
    return {
      items: INITIAL_ITEMS,
      notes: INITIAL_NOTES,
      contacts: INITIAL_CONTACTS,
      settings: DEFAULT_SETTINGS,
    };
  }

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Ensure all fields exist
      return {
        items: parsed.items || INITIAL_ITEMS,
        notes: parsed.notes || INITIAL_NOTES,
        contacts: parsed.contacts || INITIAL_CONTACTS,
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      };
    } catch (e) {
      console.error('Failed to parse vault state', e);
    }
  }

  return {
    items: INITIAL_ITEMS,
    notes: INITIAL_NOTES,
    contacts: INITIAL_CONTACTS,
    settings: DEFAULT_SETTINGS,
  };
}

export function saveVaultState(state: VaultState) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}
