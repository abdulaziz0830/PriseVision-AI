import { useState, type ReactElement } from 'react';
import { LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Package, Users, Store, Activity, ScrollText, BarChart3, Tags } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BrandMark } from '@/assets/BrandMark';
import { Badge, Button, Container } from '@/components';
import { useT } from '@/i18n/useT';
import { ROUTE_PATHS } from '@/routes/paths';
import { useAdminUiStore } from '@/stores/adminUiStore';
import { useAuthStore } from '@/stores/authStore';
import './AdminLayout.scss';

export function AdminLayout(): ReactElement {
  const t = useT();
  const userEmail = useAuthStore((state) => state.user?.email ?? '');
  const logout = useAuthStore((state) => state.logout);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isCollapsed = useAdminUiStore((state) => state.isSidebarCollapsed);
  const isMobileOpen = useAdminUiStore((state) => state.isMobileSidebarOpen);
  const toggleSidebar = useAdminUiStore((state) => state.toggleSidebar);
  const toggleMobileSidebar = useAdminUiStore((state) => state.toggleMobileSidebar);
  const closeMobileSidebar = useAdminUiStore((state) => state.closeMobileSidebar);

  const sidebarClasses = [
    'nr-admin-layout__sidebar',
    isCollapsed ? 'nr-admin-layout__sidebar--collapsed' : '',
    isMobileOpen ? 'nr-admin-layout__sidebar--mobile-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="nr-admin-layout">
      {isMobileOpen ? (
        <div
          className="nr-admin-layout__backdrop"
          aria-hidden="true"
          onClick={closeMobileSidebar}
        />
      ) : null}

      <aside className={sidebarClasses} aria-label="Admin navigation">
        <div className="nr-admin-layout__sidebar-head">
          <Link
            to={ROUTE_PATHS.DASHBOARD}
            className="nr-admin-layout__brand"
            onClick={closeMobileSidebar}
          >
            <BrandMark size={30} />
            {!isCollapsed ? (
              <span className="nr-admin-layout__brand-title">NarxRadar Admin</span>
            ) : null}
          </Link>
        </div>

        <nav className="nr-admin-layout__nav">
          <NavLink
            to={ROUTE_PATHS.DASHBOARD}
            end
            onClick={closeMobileSidebar}
            className={({ isActive }) =>
              [
                'nr-admin-layout__nav-item',
                isActive ? 'nr-admin-layout__nav-item--active' : '',
              ]
                .filter(Boolean)
                .join(' ')
            }
          >
            <LayoutDashboard size={18} />
            {!isCollapsed ? <span>Dashboard</span> : null}
          </NavLink>
          {[
            { to: '/products', label: 'Mahsulotlar', icon: <Package size={18} /> },
            { to: '/users', label: 'Foydalanuvchilar', icon: <Users size={18} /> },
            { to: '/stores', label: 'Do‘konlar', icon: <Store size={18} /> },
            { to: '/matching', label: 'Matching review', icon: <Activity size={18} /> },
            { to: '/monitoring', label: 'Price monitoring', icon: <BarChart3 size={18} /> },
            { to: '/taxonomy', label: 'Kategoriyalar / brendlar', icon: <Tags size={18} /> },
            { to: '/audit', label: 'Audit log', icon: <ScrollText size={18} /> },
          ].map((item) => <NavLink key={item.to} to={item.to} onClick={closeMobileSidebar} className={({ isActive }) => ['nr-admin-layout__nav-item', isActive ? 'nr-admin-layout__nav-item--active' : ''].filter(Boolean).join(' ')}>{item.icon}{!isCollapsed ? <span>{item.label}</span> : null}</NavLink>)}
        </nav>

        <div className="nr-admin-layout__sidebar-foot">
          {!isCollapsed ? <span className="nr-mono">v1.0.0 · MVP</span> : <span>v0.1</span>}
        </div>
      </aside>

      <div className="nr-admin-layout__workspace">
        <header className="nr-admin-layout__topbar">
          <div className="nr-admin-layout__topbar-left">
            <Button
              variant="ghost"
              size="sm"
              className="nr-admin-layout__mobile-trigger"
              onClick={toggleMobileSidebar}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="nr-admin-layout__collapse-trigger"
              onClick={toggleSidebar}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </Button>

            <span className="nr-admin-layout__workspace-label">
              Operations &amp; Price Governance Console
            </span>
          </div>

          <div className="nr-admin-layout__topbar-right">
            <Badge variant="primary" showDot>
              Operations Console
            </Badge>
            <span className="nr-admin-layout__user nr-mono" title={userEmail}>
              {userEmail}
            </span>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<LogOut size={16} />}
              isLoading={isLoggingOut}
              onClick={() => {
                setIsLoggingOut(true);
                void logout();
              }}
            >
              {t('common.logout')}
            </Button>
          </div>
        </header>

        <main className="nr-admin-layout__content">
          <Container size="fluid">
            <Outlet />
          </Container>
        </main>
      </div>
    </div>
  );
}
