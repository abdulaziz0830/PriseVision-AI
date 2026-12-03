import type { ReactElement } from 'react';
import { Button, Card } from '@/components';
import { useT } from '@/i18n/useT';
import { useAuthStore } from '@/stores/authStore';
import './NotFoundPage.scss';

export function ForbiddenPage(): ReactElement {
  const t = useT();
  const logout = useAuthStore((state) => state.logout);

  return (
    <Card padding="lg" className="nr-admin-not-found">
      <span className="nr-admin-not-found__code">403</span>
      <h1 className="nr-admin-not-found__title">{t('forbidden.title')}</h1>
      <p className="nr-admin-not-found__desc">{t('forbidden.text')}</p>
      <Button
        variant="primary"
        onClick={() => {
          void logout();
        }}
      >
        {t('common.logout')}
      </Button>
    </Card>
  );
}
