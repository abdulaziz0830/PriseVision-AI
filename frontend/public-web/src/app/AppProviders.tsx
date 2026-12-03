import type { ReactElement, ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { browserDemo } from '@/services/api';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { queryClient } from '@/services/queryClient';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps): ReactElement {
  const Router = browserDemo ? HashRouter : BrowserRouter;
  return (
    <QueryClientProvider client={queryClient}>
      <Router>{children}</Router>
    </QueryClientProvider>
  );
}
