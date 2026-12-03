import type { ReactElement } from 'react';
import { AppProviders } from '@/app/AppProviders';
import { AppRouter } from '@/routes/AppRouter';

export function App(): ReactElement {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
