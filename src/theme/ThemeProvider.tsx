import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { useSettingsStore } from '../store/useSettingsStore';
import type { ThemeMode } from '../types/mandadito';
import { type AppThemeColors, darkTheme, lightTheme } from './tokens';

interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  colors: AppThemeColors;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'light',
  isDark: false,
  colors: lightTheme,
  setMode: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const mode = useSettingsStore((state) => state.themeMode);
  const setMode = useSettingsStore((state) => state.setThemeMode);

  const value = useMemo<ThemeContextValue>(() => {
    const isDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
    return {
      mode,
      isDark,
      colors: isDark ? darkTheme : lightTheme,
      setMode,
    };
  }, [mode, setMode, systemScheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
