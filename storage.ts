export interface SecureItem {
  id: string;
  name: string;
  size: string;
  dateAdded: string;
  category: 'photo' | 'video' | 'audio' | 'file';
  url: string; // Base64 or local URL representation
  mimeType?: string;
}

export interface SecureNote {
  id: string;
  title: string;
  content: string;
  dateAdded: string;
  category: 'Personal' | 'Work' | 'Secret' | 'Finance';
  color: string;
}

export interface SecureContact {
  id: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  avatar?: string; // Optional Base64 or generated avatar color
}

export interface VaultSettings {
  pin: string;
  decoyPin: string;
  securityQuestion: string;
  securityAnswer: string;
  theme: 'liquid-glass' | 'deep-obsidian' | 'amethyst-dusk';
  isCalculatorDecoy: boolean;
  highRefreshRate: boolean;
  dynamicTheme: boolean;
  blurSensitiveContent: boolean;
  hapticFeedback: boolean;
}

export interface VaultState {
  items: SecureItem[];
  notes: SecureNote[];
  contacts: SecureContact[];
  settings: VaultSettings;
}
