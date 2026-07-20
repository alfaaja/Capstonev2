import { createContext, useMemo, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { useThemeStore, type ThemePreference } from '../store/themeStore';
import { createAppTheme, type AppTheme } from './tokens';

export type ThemeContextValue = AppTheme & {
  preference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
};

export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
);

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((state) => state.themePreference);
  const setThemePreference = useThemeStore((state) => state.setThemePreference);
  const isDark =
    preference === 'dark' || (preference === 'system' && systemScheme === 'dark');
  const theme = useMemo(() => createAppTheme(isDark), [isDark]);

  const value = useMemo(
    () => ({ ...theme, preference, setThemePreference }),
    [preference, setThemePreference, theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
