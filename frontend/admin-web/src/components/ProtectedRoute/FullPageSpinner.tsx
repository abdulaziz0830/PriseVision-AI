import type { ReactElement } from 'react';
import { useT } from '@/i18n/useT';
import './FullPageSpinner.scss';

export function FullPageSpinner(): ReactElement {
  const t = useT();
  return (
    <div className="nr-fullpage-spinner" role="status" aria-live="polite">
      <span className="nr-fullpage-spinner__ring" aria-hidden="true" />
      <span className="nr-sr-only">{t('common.loading')}</span>
    </div>
  );
}
