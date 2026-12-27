import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { translations, type Locale } from './translations';
import type { AgencyInfo } from './types';

interface I18n {
  locale: Locale;
  /** Languages the visitor can choose from. */
  languages: Locale[];
  /** The content is written in this language, so it is shown untranslated. */
  isMain: boolean;
  setLocale: (l: Locale) => void;
  /** Text direction for the website. The dashboard is always left to right. */
  dir: 'ltr' | 'rtl';
  t: (key: string) => string;
}

const Ctx = createContext<I18n>({
  locale: 'fr',
  languages: ['fr'],
  isMain: true,
  dir: 'ltr',
  setLocale: () => {},
  t: (k) => k,
});

const ALL: Locale[] = ['fr', 'ar', 'en'];

/** Main language first. An API without the language fields offers all of them. */
export function siteLanguages(agency?: AgencyInfo): Locale[] {
  return agency?.language ? [...new Set([agency.language, ...(agency.languages ?? [])])] : ALL;
}

/** Inside a website or its dashboard, pass the agency: it limits the languages. */
export function I18nProvider({ agency, children }: { agency?: AgencyInfo; children: ReactNode }) {
  const [choice, setLocaleState] = useState<Locale>(() => {
    const saved = localStorage?.getItem('locale');
    if (saved && saved in translations) return saved as Locale;
    return navigator.language?.startsWith('ar') ? 'ar' : 'fr';
  });
  const languages = siteLanguages(agency);
  const locale = languages.includes(choice) ? choice : languages[0];

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage?.setItem('locale', l);
    document.documentElement.lang = l;
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = (key: string): string =>
    translations[locale][key] ?? translations.en[key] ?? key;

  return (
    <Ctx.Provider value={{ locale, languages, isMain: locale === agency?.language, dir: locale === 'ar' ? 'rtl' : 'ltr', setLocale, t }}>{children}</Ctx.Provider>
  );
}

export function useI18n(): I18n {
  return useContext(Ctx);
}
