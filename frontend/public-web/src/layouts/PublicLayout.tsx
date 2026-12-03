import {BrandMark} from '@/assets/BrandMark';
import { useEffect, useState, type ReactElement } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowRight, Menu } from 'lucide-react';
import { Container } from '@/components';
import { useT } from '@/i18n/useT';
import { browserDemo, currentProfile } from '@/services/api';
import { ROUTE_PATHS } from '@/routes/paths';
import { usePublicUiStore } from '@/stores/uiStore';
import type { SupportedLocale } from '@/types/common';
import './PublicLayout.scss';

const LOCALES: readonly SupportedLocale[] = ['uz', 'ru', 'en'];

export function PublicLayout(): ReactElement {
  const [mobileOpen, setMobileOpen] = useState(false);
  const locale = usePublicUiStore((state) => state.locale);
  const setLocale = usePublicUiStore((state) => state.setLocale);
  const t = useT();
  const account = Boolean(currentProfile());

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const closeMenu = (): void => { setMobileOpen(false); };

  return (
    <div className="nr-public-layout">
      <div className="nr-topline"><Container><span>{browserDemo ? t('demo.local') : t('topline.left')}</span>
        <span>{t('topline.right')}</span></Container></div>
      <header className="nr-public-layout__header">
        <Container className="nr-public-layout__header-inner">
          <Link to={ROUTE_PATHS.HOME} className="nr-public-layout__brand" onClick={closeMenu}><span className="nr-brand-symbol"><BrandMark size={25} /></span><span className="nr-brand-copy"><strong>NarxRadar<span> AI</span></strong><small>SMART PRICE INTELLIGENCE</small></span></Link>
          <nav className={`nr-nav ${mobileOpen ? 'nr-nav--open' : ''}`} aria-label={t('nav.aria')} onClick={closeMenu}>
            <NavLink to="/catalog">{t('nav.catalog')}</NavLink>
            <NavLink to="/compare">{t('nav.compare')}</NavLink>
            <NavLink to="/favorites">{t('nav.favorites')}</NavLink>
            <NavLink to="/dashboard">{t('nav.account')}</NavLink>
            <NavLink to={account ? "/dashboard" : "/login"} className="nr-nav__login">{t(account ? 'nav.account' : 'nav.login')}</NavLink>
          </nav>
          <div className="nr-header-actions">
            <div className="nr-locale">{LOCALES.map((item) => <button key={item} type="button" aria-pressed={locale === item} className={locale === item ? 'active' : ''} onClick={() => { setLocale(item); }}>{item.toUpperCase()}</button>)}</div>
            <Link className="nr-header-cta" to={account ? '/dashboard' : '/login'}>{t(account ? 'nav.account' : 'nav.login')} <ArrowRight size={15} /></Link>
            <button className="nr-mobile-menu" type="button" aria-label={t('nav.menu')} aria-expanded={mobileOpen} onClick={() => { setMobileOpen((value) => !value); }}><Menu /></button>
          </div>
        </Container>
      </header>
      <main><Outlet /></main>
      <footer className="nr-footer"><Container className="nr-footer__inner"><Link to={ROUTE_PATHS.HOME} className="nr-public-layout__brand"><span className="nr-brand-symbol"><BrandMark size={22} /></span><span className="nr-brand-copy"><strong>NarxRadar<span> AI</span></strong><small>SMART PRICE INTELLIGENCE</small></span></Link><p>{t('footer.about')}</p><span>© {new Date().getFullYear()} NarxRadar AI. {t('footer.rights')}</span></Container></footer>
    </div>
  );
}
