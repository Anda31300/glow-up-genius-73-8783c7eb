/**
 * ThemeContext v2 — Global theme management for GlowRate
 *
 * V14.6 Vague 3: 11 theme families x light/dark = 22 modes.
 * Switching: document.documentElement.className = 'theme-xxx' (1 reflow, <1ms).
 */

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, ReactNode } from 'react';
import {
  type CustomThemeDef,
  SIGNATURE_MODELS,
  applyCustomPillarOverrides,
  clearPillarOverrides,
} from '@/lib/themePresets';

export type ThemeMode =
  | 'blue-light' | 'blue-dark'
  | 'pastel-light' | 'pastel-dark'
  | 'coral-light' | 'coral-dark'
  | 'neon-light' | 'neon-dark'
  | 'golden-light' | 'golden-dark'
  | 'arctic-light' | 'arctic-dark'
  | 'sakura-light' | 'sakura-dark'
  | 'slate-light' | 'slate-dark'
  | 'forest-light' | 'forest-dark'
  | 'ocean-light' | 'ocean-dark'
  | 'espresso-light' | 'espresso-dark';

export type ThemeFamily =
  | 'blue' | 'pastel' | 'coral'
  | 'neon' | 'golden' | 'arctic' | 'sakura'
  | 'slate' | 'forest' | 'ocean' | 'espresso';

export interface ThemeFamilyInfo {
  id: ThemeFamily;
  label: string;
  labelFr: string;
  primary: string;
  accent: string;
}

export const THEME_FAMILIES: ThemeFamilyInfo[] = [
  { id: 'coral', label: 'Coral', labelFr: 'Corail', primary: '#FF6F61', accent: '#FF8A78' },
  { id: 'neon', label: 'Neon Genesis', labelFr: 'Neon Genesis', primary: '#7C3AED', accent: '#22D3EE' },
  { id: 'golden', label: 'Golden Hour', labelFr: 'Heure Dorée', primary: '#C06A05', accent: '#D48B0D' },
  { id: 'arctic', label: 'Arctic Aurora', labelFr: 'Aurore Arctique', primary: '#0EA5E9', accent: '#10B981' },
  { id: 'sakura', label: 'Sakura Bloom', labelFr: 'Sakura', primary: '#D63384', accent: '#E8A0C0' },
  { id: 'slate', label: 'Clean Slate', labelFr: 'Ardoise', primary: '#374151', accent: '#64748B' },
  { id: 'forest', label: 'Forest Calm', labelFr: 'Forêt', primary: '#65A30D', accent: '#7CB342' },
  { id: 'ocean', label: 'Ocean Breeze', labelFr: 'Océan', primary: '#1E40AF', accent: '#D4A76A' },
  { id: 'espresso', label: 'Espresso', labelFr: 'Espresso', primary: '#78350F', accent: '#FEF3C7' },
  { id: 'blue', label: 'CyberGlow', labelFr: 'CyberGlow', primary: '#4A9CFF', accent: '#FF4FA0' },
  { id: 'pastel', label: 'Pastel', labelFr: 'Pastel', primary: '#F78DBA', accent: '#FFD9CE' },
];

/** Key used by admin ThemeEditor to persist custom themes */
const CUSTOM_THEMES_KEY = 'gug-custom-themes';
/** Key to persist user's active custom theme selection */
const ACTIVE_CUSTOM_KEY = 'gug-active-custom-theme';

/**
 * JSON Theme Compiler — Admin-defined themes compiled to CSS custom properties.
 * Accepts an object with HSL colors, border-radius, and animation config,
 * then applies them as CSS vars on :root for instant visual update.
 */
export interface ThemeJsonConfig {
  primary_hsl?: string;        // e.g. "350 80% 55%"
  accent_hsl?: string;         // e.g. "200 70% 60%"
  background_hsl?: string;     // e.g. "0 0% 100%"
  foreground_hsl?: string;     // e.g. "0 0% 5%"
  border_radius?: string;      // e.g. "0.75rem"
  motion_speed?: string;       // e.g. "300ms"
  motion_enter?: string;       // e.g. "cubic-bezier(0.16, 1, 0.3, 1)"
  spacing_base?: string;       // e.g. "1rem"
  font_family?: string;        // e.g. "'Inter', sans-serif"
}

function compileJsonThemeToCSS(config: ThemeJsonConfig): void {
  const root = document.documentElement;
  const mapping: [keyof ThemeJsonConfig, string][] = [
    ['primary_hsl', '--primary'],
    ['accent_hsl', '--accent'],
    ['background_hsl', '--background'],
    ['foreground_hsl', '--foreground'],
    ['border_radius', '--radius'],
    ['motion_speed', '--motion-speed'],
    ['motion_enter', '--motion-enter'],
    ['spacing_base', '--spacing-base'],
    ['font_family', '--font-family'],
  ];
  for (const [key, cssVar] of mapping) {
    if (config[key]) {
      root.style.setProperty(cssVar, config[key] as string);
    }
  }
}

function clearJsonThemeCSS(): void {
  const root = document.documentElement;
  const vars = ['--primary', '--accent', '--background', '--foreground', '--radius', '--motion-speed', '--motion-enter', '--spacing-base', '--font-family'];
  for (const v of vars) {
    root.style.removeProperty(v);
  }
}

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  family: ThemeFamily;
  isDark: boolean;
  toggleDarkMode: () => void;
  setFamily: (family: ThemeFamily) => void;
  // v14.7: Custom/composed theme support
  activeCustomTheme: CustomThemeDef | null;
  enabledCustomThemes: CustomThemeDef[];
  setCustomTheme: (def: CustomThemeDef) => void;
  clearCustomTheme: () => void;
  // v15.4: JSON Theme Compiler
  applyJsonTheme: (config: ThemeJsonConfig) => void;
  clearJsonTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'glowrate-theme-preference';

/** All CSS classes that need to be removed before applying a new theme */
const ALL_THEME_CLASSES = [
  'dark',
  'theme-pastel-light', 'theme-pastel-dark',
  'theme-coral-light', 'theme-coral-dark',
  'theme-neon-light', 'theme-neon-dark',
  'theme-golden-light', 'theme-golden-dark',
  'theme-arctic-light', 'theme-arctic-dark',
  'theme-sakura-light', 'theme-sakura-dark',
  'theme-slate-light', 'theme-slate-dark',
  'theme-forest-light', 'theme-forest-dark',
  'theme-ocean-light', 'theme-ocean-dark',
  'theme-espresso-light', 'theme-espresso-dark',
];

/** Meta theme-color hex values for each ThemeMode */
const META_COLORS: Record<ThemeMode, string> = {
  'blue-light': '#F8F9FF',
  'blue-dark': '#0D0E14',
  'pastel-light': '#FFF7FA',
  'pastel-dark': '#14141A',
  'coral-light': '#FFF8F6',
  'coral-dark': '#141417',
  'neon-light': '#F7F0FF',
  'neon-dark': '#131018',
  'golden-light': '#FFF8F0',
  'golden-dark': '#161310',
  'arctic-light': '#F0FAFF',
  'arctic-dark': '#0F1518',
  'sakura-light': '#FFF0F5',
  'sakura-dark': '#160F12',
  'slate-light': '#F5F6F7',
  'slate-dark': '#0E1012',
  'forest-light': '#F5F7F0',
  'forest-dark': '#101310',
  'ocean-light': '#F0F5FF',
  'ocean-dark': '#0F1118',
  'espresso-light': '#FFF7F0',
  'espresso-dark': '#161210',
};

const VALID_THEMES = new Set<string>(Object.keys(META_COLORS));

/**
 * Apply theme to the document element — single className swap (1 reflow)
 */
const applyTheme = (theme: ThemeMode) => {
  const root = document.documentElement;

  // Remove all theme classes in one batch
  root.classList.remove(...ALL_THEME_CLASSES);

  // Apply the right class
  if (theme === 'blue-dark') {
    root.classList.add('dark');
  } else if (theme !== 'blue-light') {
    // All other themes use 'theme-{name}' pattern
    root.classList.add(`theme-${theme}`);
    // Dark variants also need .dark so all .dark .xxx selectors in index.css match
    if (theme.endsWith('-dark')) {
      root.classList.add('dark');
    }
  }
  // blue-light = :root defaults, no class needed

  // Update meta theme-color for mobile browsers
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', META_COLORS[theme]);
  }
};

/** Extract family from ThemeMode */
const getFamily = (theme: ThemeMode): ThemeFamily =>
  theme.replace(/-light$/, '').replace(/-dark$/, '') as ThemeFamily;

/** Check if mode is dark */
const getIsDark = (theme: ThemeMode): boolean => theme.endsWith('-dark');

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

    // No stored value - E5: auto-detect prefers-color-scheme.
    // First-launch users get dark variant if their OS is in dark mode (iOS/Android system pref),
    // otherwise the configured defaultTheme. User can still toggle manually afterwards (persisted).
    if (!stored) {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      if (prefersDark && defaultTheme.endsWith('-light')) {
        return defaultTheme.replace(/-light$/, '-dark') as ThemeMode;
      }
      return defaultTheme;
    }

    // Migrate old 'light'/'dark'/'system' values to new theme names
    if (stored === 'light' || stored === 'system') return 'coral-light';
    if (stored === 'dark') return 'coral-dark';

    // Validate stored value is a valid ThemeMode
    if (VALID_THEMES.has(stored)) {
      return stored as ThemeMode;
    }

    return defaultTheme;
  });

  // v14.7: Custom/composed theme state
  const [activeCustomTheme, setActiveCustomThemeState] = useState<CustomThemeDef | null>(null);
  const [enabledCustomThemes, setEnabledCustomThemes] = useState<CustomThemeDef[]>([]);

  // Load enabled custom themes from localStorage (shared with admin ThemeEditor)
  useEffect(() => {
    const loadCustomThemes = () => {
      try {
        const stored = localStorage.getItem(CUSTOM_THEMES_KEY);
        const all: CustomThemeDef[] = stored ? JSON.parse(stored) : SIGNATURE_MODELS;
        setEnabledCustomThemes(all.filter(t => t.isEnabled));
      } catch {
        setEnabledCustomThemes(SIGNATURE_MODELS.filter(t => t.isEnabled));
      }
    };
    loadCustomThemes();

    // Listen for storage changes from admin panel (same tab or other tabs)
    const onStorage = (e: StorageEvent) => {
      if (e.key === CUSTOM_THEMES_KEY) loadCustomThemes();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Restore active custom theme from localStorage on mount
  useEffect(() => {
    try {
      const storedId = localStorage.getItem(ACTIVE_CUSTOM_KEY);
      if (storedId && enabledCustomThemes.length > 0) {
        const def = enabledCustomThemes.find(t => t.id === storedId);
        if (def) {
          setActiveCustomThemeState(def);
          applyCustomPillarOverrides(def);
        }
      }
    } catch { /* ignore */ }
  }, [enabledCustomThemes]);

  // Apply theme when it changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Persist theme to localStorage and update state
  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
  }, []);

  // Toggle between light and dark for the current family
  const toggleDarkMode = useCallback(() => {
    const fam = getFamily(theme);
    const dark = getIsDark(theme);
    setTheme(`${fam}-${dark ? 'light' : 'dark'}` as ThemeMode);
  }, [theme, setTheme]);

  // Switch family, keeping current light/dark preference
  // Also clears active custom theme when selecting a base family
  const setFamily = useCallback((fam: ThemeFamily) => {
    const dark = getIsDark(theme);
    setTheme(`${fam}-${dark ? 'dark' : 'light'}` as ThemeMode);
    // Clear custom theme when switching to base family
    if (activeCustomTheme) {
      clearPillarOverrides();
      setActiveCustomThemeState(null);
      localStorage.removeItem(ACTIVE_CUSTOM_KEY);
    }
  }, [theme, setTheme, activeCustomTheme]);

  // v14.7: Select a custom/composed theme
  const setCustomTheme = useCallback((def: CustomThemeDef) => {
    // Set the color base family
    const dark = getIsDark(theme);
    setTheme(`${def.colorBase}-${dark ? 'dark' : 'light'}` as ThemeMode);
    // Apply pillar overrides
    applyCustomPillarOverrides(def);
    setActiveCustomThemeState(def);
    localStorage.setItem(ACTIVE_CUSTOM_KEY, def.id);
  }, [theme, setTheme]);

  // v14.7: Clear custom theme, revert to base family
  const clearCustomTheme = useCallback(() => {
    clearPillarOverrides();
    setActiveCustomThemeState(null);
    localStorage.removeItem(ACTIVE_CUSTOM_KEY);
  }, []);

  // v15.4: JSON Theme Compiler — compile admin JSON to CSS vars
  const applyJsonTheme = useCallback((config: ThemeJsonConfig) => {
    compileJsonThemeToCSS(config);
    localStorage.setItem('gug-json-theme', JSON.stringify(config));
    if (import.meta.env.DEV) console.log('[ThemeCompiler] JSON theme applied:', config);
  }, []);

  const clearJsonTheme = useCallback(() => {
    clearJsonThemeCSS();
    localStorage.removeItem('gug-json-theme');
    if (import.meta.env.DEV) console.log('[ThemeCompiler] JSON theme cleared');
  }, []);

  // v15.4: Re-apply persisted JSON theme on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('gug-json-theme');
      if (stored) {
        const config = JSON.parse(stored) as ThemeJsonConfig;
        compileJsonThemeToCSS(config);
      }
    } catch { /* ignore */ }
  }, []);

  // K-09: Memoize context value to prevent unnecessary re-renders
  const value = useMemo<ThemeContextType>(() => ({
    theme,
    setTheme,
    family: getFamily(theme),
    isDark: getIsDark(theme),
    toggleDarkMode,
    setFamily,
    activeCustomTheme,
    enabledCustomThemes,
    setCustomTheme,
    clearCustomTheme,
    applyJsonTheme,
    clearJsonTheme,
  }), [theme, setTheme, toggleDarkMode, setFamily, activeCustomTheme, enabledCustomThemes, setCustomTheme, clearCustomTheme, applyJsonTheme, clearJsonTheme]);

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
