import {searchText} from '@/i18n/searchText';
import { useMemo, useState, type ReactElement } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowRight,
  BarChart3,
  Check,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { ProductTile } from './ProductPages';
import { useProducts } from '@/hooks/useCatalog';
import { useDocumentTitle } from '@/hooks';
import type { TKey } from '@/i18n/translations';
import { useLocaleTag, useMoney, useT } from '@/i18n/useT';
import './HomePage.scss';

type CategoryKey = 'all' | 'smartphones' | 'laptops';
const CATEGORIES: readonly CategoryKey[] = ['all', 'smartphones', 'laptops'];
const CATEGORY_LABEL: Record<CategoryKey, TKey> = {
  all: 'cat.all',
  smartphones: 'cat.smartphones',
  laptops: 'cat.laptops',
};

export function HomePage(): ReactElement {
  const t = useT();
  const { items, loading, failed } = useProducts();
  useDocumentTitle(t('home.doctitle'));
  const money = useMoney();
  const tag = useLocaleTag();
  const featured = items.find((item) => item.offers.length > 1);
  const offers = featured?.offers.slice(0, 3) ?? [];
  const lowest = offers[0]?.price ?? 0;
  const highest = offers.at(-1)?.price ?? 0;
  const savings = highest - lowest;
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryKey>('all');
  const products = useMemo(
    () =>
      items
        .filter(
          (item) =>
            (category === 'all' || item.category?.toLowerCase() === category) &&
            searchText(item.name).includes(searchText(query)),
        )
        .slice(0, 4),
    [items, category, query],
  );

  return (
    <div className="nr-home">
      <section className="nr-hero">
        <div className="nr-hero__copy">
          <div className="nr-kicker">
            <span className="nr-kicker__spark">
              <Sparkles size={14} />
            </span>{' '}
            {t('home.kicker')}
          </div>
          <h1>
            {t('home.h1a')}
            <br />
            <span>{t('home.h1b')}</span>
          </h1>
          <p>{t('home.lead')}</p>
          <form
            className="nr-search"
            onSubmit={(event) => {
              event.preventDefault();
              void navigate(`/catalog${query ? `?q=${encodeURIComponent(query)}` : ''}`);
            }}
          >
            <Search size={20} />
            <input
              aria-label={t('home.searchAria')}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
              }}
              placeholder={t('home.searchPlaceholder')}
            />
            <button type="submit">
              {t('home.searchBtn')} <ArrowRight size={16} />
            </button>
          </form>
          <div className="nr-hero__trust">
            <span>
              <ShieldCheck size={15} /> {t('home.trust1')}
            </span>
            <span>
              <Zap size={15} /> {t('home.trust2')}
            </span>
            <span>
              <TrendingDown size={15} /> {t('home.trust3')}
            </span>
          </div>
        </div>
        <div className="nr-hero-visual" aria-label={t('home.visualAria')}>
          <div className="nr-orbit nr-orbit--one" />
          <div className="nr-orbit nr-orbit--two" />
          <div className="nr-float-card nr-float-card--top">
            <span className="nr-float-card__icon">
              <TrendingDown size={17} />
            </span>
            <span>
              <small>{t('home.diff')}</small>
              <strong>
                {highest
                  ? ((savings / highest) * 100).toLocaleString(tag, { maximumFractionDigits: 1 }) + '%'
                  : '—'}
              </strong>
            </span>
            <ArrowDownRight size={18} className="nr-green" />
          </div>
          <div className="nr-price-card">
            <div className="nr-price-card__head">
              <span>{t('home.market')}</span>
              <span className="nr-live">
                <i /> DEMO
              </span>
            </div>
            <div className="nr-price-card__label">{featured?.name ?? t('home.market')}</div>
            <div className="nr-price-card__value">
              {lowest ? lowest.toLocaleString(tag) : '—'} <small>UZS</small>
            </div>
            <div className="nr-market-prices">
              {offers.map((offer, i) => (
                <div key={offer.id}>
                  <div>
                    <span>{offer.store}</span>
                    <b>{money(offer.price)}</b>
                  </div>
                  <div className="nr-market-track">
                    <i
                      style={{
                        width: String((offer.price / highest) * 100) + '%',
                        opacity: i === 0 ? 1 : 0.5,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="nr-chart__legend">
              <span>{t('home.diff')}</span>
              <strong>{money(savings)}</strong>
            </div>
          </div>
          <div className="nr-float-card nr-float-card--bottom">
            <span className="nr-float-card__check">
              <Check size={16} />
            </span>
            <span>
              <small>{t('home.ready')}</small>
              <strong>{t('product.offers', { n: featured?.offer_count ?? 0 })}</strong>
            </span>
          </div>
        </div>
        <div className="nr-hero__decor" />
      </section>

      <section className="nr-stats" aria-label={t('stats.aria')}>
        <div>
          <span className="nr-stat-icon">
            <ShoppingBag size={19} />
          </span>
          <span>
            <strong>{t('stats.1t')}</strong>
            <small>{t('stats.1s')}</small>
          </span>
        </div>
        <div>
          <span className="nr-stat-icon">
            <BarChart3 size={19} />
          </span>
          <span>
            <strong>{t('stats.2t')}</strong>
            <small>{t('stats.2s')}</small>
          </span>
        </div>
        <div>
          <span className="nr-stat-icon">
            <ShieldCheck size={19} />
          </span>
          <span>
            <strong>{t('stats.3t')}</strong>
            <small>{t('stats.3s')}</small>
          </span>
        </div>
        <div>
          <span className="nr-stat-icon">
            <Zap size={19} />
          </span>
          <span>
            <strong>{t('stats.4t')}</strong>
            <small>{t('stats.4s')}</small>
          </span>
        </div>
      </section>

      <section className="nr-products">
        <div className="nr-section-heading">
          <div>
            <span className="nr-overline">{t('home.productsOverline')}</span>
            <h2>{t('home.productsTitle')}</h2>
            <p>{t('home.productsSub')}</p>
          </div>
          <Link className="nr-text-link" to="/catalog">
            {t('home.viewAll')} <ArrowRight size={17} />
          </Link>
        </div>
        <div className="nr-category-row">
          <div className="nr-categories">
            {CATEGORIES.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? 'is-active' : ''}
                onClick={() => {
                  setCategory(item);
                }}
              >
                {t(CATEGORY_LABEL[item])}
              </button>
            ))}
          </div>
        </div>
        <div className="nr-product-grid">
          {products.map((product) => (
            <ProductTile key={product.id} product={product} />
          ))}
          {loading && <p>{t('common.loading')}</p>}
          {failed && <p role="alert">{t('common.error.api')}</p>}
          {!failed && !loading && products.length === 0 && (
            <div className="nr-empty">{t('home.noMatch')}</div>
          )}
        </div>
        <p className="nr-demo-note">{t('home.demoNote')}</p>
      </section>

      <section className="nr-cta">
        <div>
          <span className="nr-overline">{t('home.ctaOverline')}</span>
          <h2>
            {t('home.ctaA')}
            <br />
            {t('home.ctaB')}
          </h2>
          <p>{t('home.ctaP')}</p>
        </div>
        <div className="nr-cta__mark">
          <BarChart3 size={52} />
          <span>
            {t('home.ctaMarkA')}
            <br />
            {t('home.ctaMarkB')}
          </span>
        </div>
      </section>
    </div>
  );
}
