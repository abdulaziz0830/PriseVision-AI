import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@/components';
import { useDocumentTitle } from '@/hooks';
import { ROUTE_PATHS } from '@/routes/paths';
import './NotFoundPage.scss';

export function NotFoundPage(): ReactElement {
  useDocumentTitle('404 — NarxRadar AI Admin');
  const navigate = useNavigate();

  return (
    <Card padding="lg" className="nr-admin-not-found">
      <span className="nr-admin-not-found__code">404</span>
      <h1 className="nr-admin-not-found__title">Route Not Found</h1>
      <p className="nr-admin-not-found__desc">
        The requested administrative route does not exist in the current router tree.
      </p>
      <Button
        variant="primary"
        onClick={() => {
          void navigate(ROUTE_PATHS.DASHBOARD);
        }}
      >
        Back to Admin Overview
      </Button>
    </Card>
  );
}
