import type { ReactElement, ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { FullPageSpinner } from '@/components/ProtectedRoute/FullPageSpinner';
import { ForbiddenPage } from '@/pages/ForbiddenPage';
import { ROUTE_PATHS } from '@/routes/paths';
import { useAuthStore } from '@/stores/authStore';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps): ReactElement {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (status === 'initializing') {
    return <FullPageSpinner />;
  }
  if (status === 'unauthenticated') {
    return <Navigate replace to={ROUTE_PATHS.LOGIN} state={{ from: location.pathname }} />;
  }
  if (status === 'mfa_required') {
    return <Navigate replace to={ROUTE_PATHS.MFA_VERIFY} />;
  }
  if (!user?.roles.includes('ADMIN')) {
    return <ForbiddenPage />;
  }
  return <>{children}</>;
}
