/**
 * ThemeContext - Global theme management for GlowRate
 *
 * Provides Blue Light/Dark + Pastel Light/Dark theme modes with persistent storage.
 */

import React, { createContext, useContext, useEffect, useState, useMemo, ReactNode } from 'react';

export type ThemeMode = 'blue-light' | 'blue-dark' | 'pastel-light' | 'pastel-dark' | 'coral-light' | 'coral-dark';

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'glowrate-theme-preference';

/**
 * Apply theme to the document element
 */
const applyTheme = (theme: ThemeMode) => {
  const root = document.documentElement;

  // Remove all theme classes first
  root.classList.remove('dark', 'theme-pastel-light', 'theme-pastel-dark', 'theme-coral-light', 'theme-coral-dark');

  // Apply appropriate class
  switch (theme) {
    case 'blue-dark':
      root.classList.add('dark');
      break;
    case 'pastel-light':
      root.classList.add('theme-pastel-light');
      break;
    case 'pastel-dark':
      root.classList.add('theme-pastel-dark');
      break;
    case 'coral-light':
      root.classList.add('theme-coral-light');
      break;
    case 'coral-dark':
      root.classList.add('theme-coral-dark');
      break;
    case 'blue-light':
    default:
      // No class needed - uses :root defaults
      break;
  }

  // Update meta theme-color for mobile browsers
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    const colors = {
      'blue-light': '#F8F9FF',
      'blue-dark': '#0D0E14',
      'pastel-light': '#FFF7FA',
      'pastel-dark': '#14141A',
      'coral-light': '#FFF8F6',
      'coral-dark': '#141417'
    };
    metaThemeColor.setAttribute('content', colors[theme]);
  }
};

interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: ThemeMode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultTheme = 'coral-light',
}) => {
  // Initialize theme from localStorage or default
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return defaultTheme;

    const stored = localStorage.getItem(THEME_STORAGE_KEY);

    // No stored value - use default
    if (!stored) return defaultTheme;

    // Migrate old 'light'/'dark'/'system' values to new theme names
    if (stored === 'light' || stored === 'system') return 'pastel-light';
    if (stored === 'dark') return 'pastel-dark';

    // Validate stored value is a valid ThemeMode
    const validThemes: ThemeMode[] = ['blue-light', 'blue-dark', 'pastel-light', 'pastel-dark', 'coral-light', 'coral-dark'];
    if (validThemes.includes(stored as ThemeMode)) {
      return stored as ThemeMode;
    }

    return defaultTheme;
  });

  // Apply theme when it changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Persist theme to localStorage and update state
  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
  };

  // K-09: Memoize context value to prevent unnecessary re-renders
  const value = useMemo<ThemeContextType>(() => ({ theme, setTheme }), [theme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

/**
 * Hook to access theme context
 */
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
};
