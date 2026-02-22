import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { translations, Language } from '@/lib/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [language, setLanguageState] = useState<Language>('en');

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

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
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
