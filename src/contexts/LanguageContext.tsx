import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { translations, Language } from '@/lib/translations';

const LANG_STORAGE_KEY = 'gug-language';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  // M-06: Read from localStorage first (instant), then sync with Supabase
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    return (localStorage.getItem(LANG_STORAGE_KEY) as Language) || 'en';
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
        setLanguageState(data.language as Language);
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
    setLanguageState(lang);
    // M-06: Persist to localStorage
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    // L-08: Sync document.lang for screen readers
    document.documentElement.lang = lang;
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

  // L-08: Keep document.lang in sync
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // K-09: Memoize context value to prevent unnecessary re-renders
  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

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
