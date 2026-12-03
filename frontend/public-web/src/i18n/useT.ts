import { useCallback } from 'react';
import { usePublicUiStore } from '@/stores/uiStore';
import { INTL_TAG, translations, type TKey } from './translations';

export type TFunction = (key: TKey, vars?: Record<string, string | number>) => string;

export function useT(): TFunction {
  const locale = usePublicUiStore((state) => state.locale);
  return useCallback<TFunction>(
    (key, vars) => {
      const text = translations[locale][key];
      if (!vars) return text;
      return text.replace(/\{(\w+)\}/g, (_match, name: string) => String(vars[name] ?? ''));
    },
    [locale],
  );
}

export function useLocaleTag(): string {
  const locale = usePublicUiStore((state) => state.locale);
  return INTL_TAG[locale];
}

export function useMoney(): (value: number | null | undefined) => string {
  const t = useT();
  const tag = useLocaleTag();
  return useCallback(
    (value) => (value == null ? t('money.na') : `${new Intl.NumberFormat(tag).format(value)} ${t('money.uzs')}`),
    [t, tag],
  );
}

export function useCategoryLabel(): (name?: string | null) => string {
  const t = useT();
  return useCallback(
    (name) => {
      const key = `cat.${(name ?? '').toLowerCase()}`;
      if (key in translations.uz) return t(key as TKey);
      return name || t('product.fallbackCat');
    },
    [t],
  );
}
