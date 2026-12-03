import { create } from 'zustand';
import { LOCALES, type Locale } from '@/i18n/translations';

const STORAGE_KEY = 'nr_admin_locale';

function readInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const match = LOCALES.find((locale) => locale === stored);
    if (match) return match;
  } catch {
    // storage unavailable (private mode) -> fall through to default
  }
  return 'uz';
}

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

// A UI language preference is not sensitive, unlike the access token (which is never persisted).
export const useLocaleStore = create<LocaleState>((set) => ({
  locale: readInitialLocale(),
  setLocale: (locale) => {
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore
    }
    set({ locale });
  },
}));
