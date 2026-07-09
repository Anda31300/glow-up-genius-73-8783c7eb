import { useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

const META_COLORS: Record<string, string> = {
  'blue-light': '#F8F9FF', 'blue-dark': '#0D0E14',
  'pastel-light': '#FFF7FA', 'pastel-dark': '#14141A',
  'coral-light': '#FAFAFB', 'coral-dark': '#0B0B0E',
  'neon-light': '#F7F0FF', 'neon-dark': '#131018',
  'golden-light': '#FFF8F0', 'golden-dark': '#161310',
  'arctic-light': '#F0FAFF', 'arctic-dark': '#0F1518',
  'sakura-light': '#FFF0F5', 'sakura-dark': '#160F12',
  'slate-light': '#F5F6F7', 'slate-dark': '#0E1012',
  'forest-light': '#F5F7F0', 'forest-dark': '#101310',
  'ocean-light': '#F0F5FF', 'ocean-dark': '#0F1118',
  'espresso-light': '#FFF7F0', 'espresso-dark': '#161210',
};

export const ThemeColorManager = () => {
  const { theme, isDark } = useTheme();

  useEffect(() => {
    const themeColor = META_COLORS[theme] || META_COLORS['coral-light'];

    // Ensure meta theme-color tag exists
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(metaThemeColor);
    }
    metaThemeColor.setAttribute('content', themeColor);

    // Apple status bar style
    let metaAppleStatusBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (!metaAppleStatusBar) {
      metaAppleStatusBar = document.createElement('meta');
      metaAppleStatusBar.setAttribute('name', 'apple-mobile-web-app-status-bar-style');
      document.head.appendChild(metaAppleStatusBar);
    }
    // P0-5: Force Light Mode — always 'default' until Dark Mode V1.1 (P2)
    metaAppleStatusBar.setAttribute('content', 'default');
  }, [theme, isDark]);

  return null;
};
