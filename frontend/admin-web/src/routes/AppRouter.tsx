import { useEffect, type ReactElement } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/ProtectedRoute/ProtectedRoute';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminAuditPage, AdminDashboardPage, AdminMatchingPage, AdminMonitoringPage, AdminProductsPage, AdminStoresPage, AdminTaxonomyPage, AdminUsersPage } from '@/pages/AdminPages';
import { LoginPage } from '@/pages/LoginPage';
import { MfaVerifyPage } from '@/pages/MfaVerifyPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ROUTE_PATHS } from '@/routes/paths';
import { useAuthStore } from '@/stores/authStore';

export function AppRouter(): ReactElement {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  // Silent session restore on every full page load (F5): refresh cookie -> new in-memory access token.
  useEffect(() => {
    void initializeAuth();
  }, [initializeAuth]);

  return (
    <Routes>
      <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
      <Route path={ROUTE_PATHS.MFA_VERIFY} element={<MfaVerifyPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path={ROUTE_PATHS.DASHBOARD} element={<AdminDashboardPage />} />
        <Route path={ROUTE_PATHS.PRODUCTS} element={<AdminProductsPage />} />
        <Route path={ROUTE_PATHS.USERS} element={<AdminUsersPage />} />
        <Route path={ROUTE_PATHS.STORES} element={<AdminStoresPage />} />
        <Route path={ROUTE_PATHS.MATCHING} element={<AdminMatchingPage />} />
        <Route path={ROUTE_PATHS.MONITORING} element={<AdminMonitoringPage />} />
        <Route path={ROUTE_PATHS.TAXONOMY} element={<AdminTaxonomyPage />} />
        <Route path={ROUTE_PATHS.AUDIT} element={<AdminAuditPage />} />
        <Route path={ROUTE_PATHS.NOT_FOUND} element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
