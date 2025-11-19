import { useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export const ThemeColorManager = () => {
  const { theme } = useTheme();

  useEffect(() => {
    const themeColors = {
      'blue-light': '#F8F9FF',
      'blue-dark': '#0D0E14',
      'pastel-light': '#FFF7FA',
      'pastel-dark': '#14141A',
      'coral-light': '#FFF8F6',
      'coral-dark': '#141417'
    };
    const themeColor = themeColors[theme] || themeColors['coral-light'];

    // Update theme-color meta tag
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(metaThemeColor);
    }
    metaThemeColor.setAttribute('content', themeColor);

    // Update Apple status bar style
    let metaAppleStatusBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (!metaAppleStatusBar) {
      metaAppleStatusBar = document.createElement('meta');
      metaAppleStatusBar.setAttribute('name', 'apple-mobile-web-app-status-bar-style');
      document.head.appendChild(metaAppleStatusBar);
    }
    const isDark = theme === 'blue-dark' || theme === 'pastel-dark' || theme === 'coral-dark';
    metaAppleStatusBar.setAttribute('content', isDark ? 'black-translucent' : 'default');
  }, [theme]);

  return null;
};
