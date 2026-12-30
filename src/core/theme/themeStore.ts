import { Appearance, Platform } from 'react-native';
import { create } from 'zustand';

import { secureStorage } from '@/core/storage';

export type ThemePreference = 'system' | 'light' | 'dark';

const THEME_KEY = 'theme_preference';

const isPreference = (value: unknown): value is ThemePreference =>
  value === 'system' || value === 'light' || value === 'dark';

/** `'unspecified'` hands the choice back to the device. react-native-web has no override, so the web build follows the system. */
function applyScheme(preference: ThemePreference) {
  if (Platform.OS === 'web') return;
  Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference);
}

type ThemeState = {
  preference: ThemePreference;
  /** True once the saved choice was read and applied, so the first frame is already in the right scheme. */
  ready: boolean;
  /** Load the saved choice. Call once at startup. */
  restore: () => Promise<void>;
  setPreference: (preference: ThemePreference) => Promise<void>;
};

// A device preference, not a session: it is kept on sign-out and for the next account.
export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  ready: false,

  restore: async () => {
    let saved: string | null = null;
    try {
      saved = await secureStorage.get(THEME_KEY);
    } catch {
      // An unreadable store only loses the saved choice: follow the system.
    }
    const preference = isPreference(saved) ? saved : 'system';
    applyScheme(preference);
    set({ preference, ready: true });
  },

  setPreference: async (preference) => {
    applyScheme(preference);
    set({ preference });
    try {
      await secureStorage.set(THEME_KEY, preference);
    } catch {
      // The choice still holds for this run; it just will not survive a restart.
    }
  },
}));
