import { create } from 'zustand';

export type ThemePreference = 'system' | 'light' | 'dark';

export type ThemeState = {
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
};

export const useThemeStore = create<ThemeState>()((set) => ({
  themePreference: 'system',
  setThemePreference: (themePreference) => set({ themePreference }),
}));
