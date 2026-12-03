import type { ReactElement } from 'react';
import { currentProfile } from '@/services/api';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import {
  AlertsPage,
  AuthPage,
  CatalogPage,
  ComparePage,
  DashboardPage,
  FavoritesPage,
  NotificationsPage,
  ProductDetailPage,
} from '@/pages/ProductPages';

export function AppRouter(): ReactElement {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route element={<PersonalPages />}>
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

function PersonalPages(): ReactElement {
  return currentProfile() ? <Outlet /> : <Navigate to="/login" replace />;
}
