import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@/components';
import { useDocumentTitle } from '@/hooks';
import { useT } from '@/i18n/useT';
import { ROUTE_PATHS } from '@/routes/paths';
import './NotFoundPage.scss';

export function NotFoundPage(): ReactElement {
  const t = useT();
  useDocumentTitle(`404 — ${t('nf.title')} | NarxRadar AI`);
  const navigate = useNavigate();

  return (
    <Card padding="lg" className="nr-not-found">
      <span className="nr-not-found__code">404</span>
      <h1 className="nr-not-found__title">{t('nf.title')}</h1>
      <p className="nr-not-found__desc">{t('nf.desc')}</p>
      <Button
        variant="primary"
        onClick={() => {
          void navigate(ROUTE_PATHS.HOME);
        }}
      >
        {t('nf.btn')}
      </Button>
    </Card>
  );
}
