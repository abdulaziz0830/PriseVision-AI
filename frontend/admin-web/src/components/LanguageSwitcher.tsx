import type { ReactElement } from 'react';
import { LOCALES } from '@/i18n/translations';
import { useT } from '@/i18n/useT';
import { useLocaleStore } from '@/stores/localeStore';

export function LanguageSwitcher(): ReactElement {
  const t = useT();
  const locale = useLocaleStore((state) => state.locale);
  const setLocale = useLocaleStore((state) => state.setLocale);

  return (
    <div className="nr-lang" role="group" aria-label={t('common.language')}>
      {LOCALES.map((item) => (
        <button
          key={item}
          type="button"
          className={['nr-lang__btn', item === locale ? 'nr-lang__btn--active' : ''].filter(Boolean).join(' ')}
          aria-pressed={item === locale}
          onClick={() => {
            setLocale(item);
          }}
        >
          {item.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
