import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { translations, Language, loadLanguage } from '@/lib/translations';

const LANG_STORAGE_KEY = 'gug-language';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  tCount: (key: string, count: number) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  // M-06: Read from localStorage first (instant), then sync with Supabase
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = (localStorage.getItem(LANG_STORAGE_KEY) as Language) || 'en';
    // V4.7: Kick off lazy load for non-eagerly-loaded languages
    if (saved !== 'en' && saved !== 'fr') {
      loadLanguage(saved);
    }
    return saved;
  });

  const loadUserLanguage = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('language')
        .eq('id', user.id)
        .single();

      if (!error && data?.language) {
        const lang = data.language as Language;
        await loadLanguage(lang);
        setLanguageState(lang);
      }
    } catch (error) {
      console.error('Error loading language:', error);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadUserLanguage();
    }
  }, [user, loadUserLanguage]);

  const setLanguage = (lang: Language) => {
    // V4.7: Lazy-load translations before switching
    loadLanguage(lang).then(() => {
      setLanguageState(lang);
      // M-06: Persist to localStorage
      localStorage.setItem(LANG_STORAGE_KEY, lang);
      // L-08: Sync document.lang for screen readers
      document.documentElement.lang = lang;
    });
  };

  const t = (key: string): string => {
    const keys = key.split('.');
    let value: Record<string, unknown> | string | string[] | undefined = translations[language] as Record<string, unknown>;

    for (const k of keys) {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        value = value[k] as typeof value;
      } else {
        value = undefined;
      }
      if (value === undefined) {
        // Fallback to English if translation missing
        let fallback: Record<string, unknown> | string | string[] | undefined = translations['en'] as Record<string, unknown>;
        for (const fk of keys) {
          if (fallback && typeof fallback === 'object' && !Array.isArray(fallback)) {
            fallback = fallback[fk] as typeof fallback;
          } else {
            fallback = undefined;
          }
          if (fallback === undefined) return key;
        }
        return (fallback as string) || key;
      }
    }

    return (value as string) || key;
  };

  // 3.14: ICU-style pluralisation — keys use .zero / .one / .other suffixes
  const tCount = (key: string, count: number): string => {
    const suffix = count === 0 ? 'zero' : count === 1 ? 'one' : 'other';
    const plural = t(`${key}.${suffix}`);
    // If a specific plural form exists, use it (replace {count} placeholder)
    if (plural !== `${key}.${suffix}`) {
      return plural.replace('{count}', String(count));
    }
    // Fallback: try .other, then raw key
    const fallback = t(`${key}.other`);
    if (fallback !== `${key}.other`) {
      return fallback.replace('{count}', String(count));
    }
    return `${count}`;
  };

  // L-08: Keep document.lang in sync
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // K-09: Memoize context value to prevent unnecessary re-renders
  const value = useMemo(() => ({ language, setLanguage, t, tCount }), [language, setLanguage, t, tCount]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
