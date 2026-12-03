import { useCallback } from 'react';
import { translations, type TranslationKey } from '@/i18n/translations';
import { useLocaleStore } from '@/stores/localeStore';

export function useT(): (key: TranslationKey) => string {
  const locale = useLocaleStore((state) => state.locale);
  return useCallback((key: TranslationKey) => translations[locale][key], [locale]);
}
