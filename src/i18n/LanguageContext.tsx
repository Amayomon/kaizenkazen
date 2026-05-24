import { createContext, useContext, useEffect, useMemo, useState, ReactNode, useCallback } from 'react';
import {
  translations,
  interpolate,
  LOCALES,
  type Language,
  type TranslationKey,
} from './translations';
import { setCurrentLanguage } from './runtime';

const STORAGE_KEY = 'app-language';

function detectLanguage(): Language {
  if (typeof window === 'undefined') return 'cs';
  const stored = window.localStorage.getItem(STORAGE_KEY) as Language | null;
  if (stored && ['cs', 'en', 'ja'].includes(stored)) return stored;
  const nav = window.navigator.language?.toLowerCase() ?? '';
  if (nav.startsWith('cs') || nav.startsWith('sk')) return 'cs';
  if (nav.startsWith('ja')) return 'ja';
  return 'en';
}

interface LanguageContextValue {
  language: Language;
  locale: string;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const initial = detectLanguage();
    setCurrentLanguage(initial);
    return initial;
  });

  useEffect(() => {
    setCurrentLanguage(language);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => {
      const dict = translations[language] || translations.cs;
      const raw = dict[key] ?? translations.cs[key] ?? (key as string);
      return interpolate(raw, vars);
    },
    [language],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ language, locale: LOCALES[language], setLanguage, t }),
    [language, setLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

// Helper to bind translations to locale-aware date/number formatting
export function useLocale() {
  const { locale, language } = useLanguage();
  return { locale, language };
}
