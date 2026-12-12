import { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getItem, setItem, STORAGE_KEYS } from '../utils/storage';

export const ThemeContext = createContext(null);

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const stored = getItem(STORAGE_KEYS.THEME);
  if (stored === 'dark' || stored === 'light') return stored;
  const prefs = getItem(STORAGE_KEYS.THEME_PREFS);
  if (prefs?.theme === 'dark' || prefs?.theme === 'light') return prefs.theme;
  if (document.documentElement.classList.contains('dark-mode')) return 'dark';
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark-mode', isDark);
    setItem(STORAGE_KEYS.THEME, theme, { raw: true });
    setItem(STORAGE_KEYS.THEME_PREFS, { theme });
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme
    }),
    [theme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
