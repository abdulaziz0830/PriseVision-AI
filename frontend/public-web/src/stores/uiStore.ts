import { create } from 'zustand';
import type { SupportedLocale } from '@/types/common';

interface PublicUiState {
  locale: SupportedLocale;
  isMobileNavOpen: boolean;
  setLocale: (locale: SupportedLocale) => void;
  toggleMobileNav: () => void;
  closeMobileNav: () => void;
}

const STORAGE_KEY = 'nr_locale';

function isLocale(value: unknown): value is SupportedLocale {
  return value === 'uz' || value === 'ru' || value === 'en';
}

function readInitialLocale(): SupportedLocale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  const fromEnv: unknown = import.meta.env.VITE_DEFAULT_LOCALE;
  return isLocale(fromEnv) ? fromEnv : 'uz';
}

export const usePublicUiStore = create<PublicUiState>((set) => ({
  locale: readInitialLocale(),
  isMobileNavOpen: false,
  setLocale: (locale) => {
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      /* storage unavailable */
    }
    set({ locale });
  },
  toggleMobileNav: () => {
    set((state) => ({ isMobileNavOpen: !state.isMobileNavOpen }));
  },
  closeMobileNav: () => {
    set({ isMobileNavOpen: false });
  },
}));
