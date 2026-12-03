import { UzumBrush, useBrush } from '@/components/UzumBrush';
import imageCredits from '@/assets/models/credits.json';
import {searchText} from '@/i18n/searchText';
import {PriceHistory} from './PriceHistory';
import { useQueryClient } from '@tanstack/react-query';
import { useFavorites, useProducts } from '@/hooks/useCatalog';
import { useEffect, useMemo, useState, type SyntheticEvent, type ReactElement } from 'react';
import { Navigate, Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { deviceKind } from '@/components/ProductCard/deviceKind';
import { ProductCard, ProductImage } from '@/components/ProductCard/ProductCard';
import { useCategoryLabel, useLocaleTag, useMoney, useT } from '@/i18n/useT';
import { api, browserDemo, currentProfile, type Product } from '@/services/api';

type CategoryFilter = 'all' | 'smartphones' | 'laptops';
type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'name';

const CATEGORY_TABS: readonly {
  key: CategoryFilter;
  label: 'cat.all' | 'cat.smartphones' | 'cat.laptops';
}[] = [
  { key: 'all', label: 'cat.all' },
  { key: 'smartphones', label: 'cat.smartphones' },
  { key: 'laptops', label: 'cat.laptops' },
];

export function CatalogPage(): ReactElement {
  const t = useT();
  const { items, loading, failed } = useProducts();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const [category, setCategory] = useState<CategoryFilter | 'care'>('all');
  const [sort, setSort] = useState<SortKey>('featured');
  const brush = useBrush();
  const showBrush = (category === 'all' || category === 'care') && searchText(
    [brush.text[0], 'TISHOTKA2026 Uzum Market elektr tish chotkasi toothbrush зубная щетка'].join(' ')
  ).includes(searchText(query));
  const sorted = useMemo(() => {
    const filtered = items.filter(
      (p) =>
        (!query || searchText(p.name).includes(searchText(query))) &&
        (category === 'all' || p.category?.toLowerCase() === category),
    );
    return [...filtered].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (a.best_price == null) return b.best_price == null ? 0 : 1;
      if (b.best_price == null) return -1;
      const pa = a.best_price;
      const pb = b.best_price;
      return sort === 'price_desc' ? pb - pa : pa - pb;
    });
  }, [items, query, category, sort]);

  const tiles: (Product | null)[] = [...sorted];
  if (showBrush) {
    const at = sort === 'featured' ? 0 : sorted.findIndex(p => {
      if (sort === 'name') return brush.text[0].localeCompare(p.name) < 0;
      if (brush.price === null) return false;
      return p.best_price == null || (sort === 'price_desc' ? brush.price > p.best_price : brush.price < p.best_price);
    });
    tiles.splice(at < 0 ? tiles.length : at, 0, null);
  }
  return (
    <section className="nr-page">
      <div className="nr-page-head">
        <span className="nr-overline">{t('catalog.overline')}</span>
        <h1>{t('catalog.title')}</h1>
        <p>{t('catalog.sub')}</p>
      </div>
      <div className="nr-toolbar">
        <input
          value={query}
          onChange={(e) => {
            setParams(e.target.value ? { q: e.target.value } : {}, { replace: true });
          }}
          placeholder={t('catalog.search')}
        />
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as SortKey);
          }}
        >
          <option value="featured">{brush.text[4]}</option>
          <option value="price_asc">{t('sort.asc')}</option>
          <option value="price_desc">{t('sort.desc')}</option>
          <option value="name">{t('sort.name')}</option>
        </select>
      </div>
      <div className="nr-category-row">
        <div className="nr-categories">
          {CATEGORY_TABS.map((tab) => (
            <button
              type="button"
              key={tab.key}
              className={category === tab.key ? 'is-active' : ''}
              onClick={() => {
                setCategory(tab.key);
              }}
            >
              {t(tab.label)}
            </button>
          ))}
          <button type="button" className={category === 'care' ? 'is-active' : ''} onClick={() => setCategory('care')}>{brush.text[1]}</button>
        </div>
      </div>
      {failed && <p className="nr-alert nr-alert--error">{t('common.error.api')}</p>}
      {loading ? (
        <p>{t('common.loading')}</p>
      ) : (
        <div className="nr-catalog-grid">
          {tiles.map(p => p ? <ProductTile key={p.id} product={p} /> : <UzumBrush key="uzum-brush" {...brush} />)}
        </div>
      )}
      {!loading && !failed && tiles.length === 0 && (
        <div className="nr-empty-state">{t('catalog.empty')}</div>
      )}
    </section>
  );
}

export function ProductTile({ product }: { product: Product }): ReactElement {
  const t = useT();
  const money = useMoney();
  const categoryLabel = useCategoryLabel();
  const navigate = useNavigate();
  const favorites = useFavorites();
  const cache = useQueryClient();
  const saved = favorites.items.some((item) => item.id === product.id);
  const [busy, setBusy] = useState(false);
  const toggle = async (): Promise<void> => {
    if (!currentProfile()) {
      void navigate('/login');
      return;
    }
    if (busy || favorites.loading) return;
    setBusy(true);
    try {
      if (saved) await api.delete(`/favorites/${String(product.id)}`);
      else await api.post(`/favorites/${String(product.id)}`);
      await cache.invalidateQueries({ queryKey: favorites.key });
    } catch {
      window.alert(t('common.error.api'));
    } finally {
      setBusy(false);
    }
  };
  const category = categoryLabel(product.category);
  return (
    <ProductCard
      to={`/products/${String(product.id)}`}
      name={product.name}
      slug={product.slug}
      imageUrl={product.image_url}
      kind={deviceKind(product.category)}
      category={product.brand ? `${category} · ${product.brand}` : category}
      price={money(product.best_price)}
      foot={t('product.offers', { n: product.offer_count })}
      saved={saved}
      onToggleSave={() => {
        void toggle();
      }}
      saveLabel={t('product.save')}
      viewLabel={t('product.view', { name: product.name })}
    />
  );
}

export function ProductDetailPage(): ReactElement {
  const t = useT();
  const money = useMoney();
  const categoryLabel = useCategoryLabel();
  const { id } = useParams();
  const [alertOpen, setAlertOpen] = useState(false);
  const [limit, setLimit] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [rate, setRate] = useState<{ rate: number; provider: string; date: string } | null>(null);
  const [rateError, setRateError] = useState(false);
  const tag = useLocaleTag();
  const navigate = useNavigate();
  const [item, setItem] = useState<Product | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setItem(null);
    setAlertOpen(false);
    setNotice('');
    setLimit('');
    setFailed(false);
    api
      .get<Product>(`/products/${String(id)}`)
      .then((r) => {
        if (active) setItem(r.data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [id]);
  if (failed)
    return (
      <section className="nr-page">
        <p className="nr-alert nr-alert--error">{t('detail.notFound')}</p>
        <Link to="/catalog">{t('detail.back')}</Link>
      </section>
    );
  if (!item) return <section className="nr-page">{t('detail.loading')}</section>;
  const createAlert = async (): Promise<void> => {
    if (!currentProfile()) {
      void navigate('/login');
      return;
    }
    const target = Number(limit);
    if (target > 0 && !submitting) {
      setSubmitting(true);
      try {
        await api.post('/alerts', { product_id: item.id, target_price: target, currency: 'UZS' });
        setNotice(t('detail.alertOk'));
        setAlertOpen(false);
      } catch {
        setNotice(t('common.error.api'));
      } finally {
        setSubmitting(false);
      }
    }
  };
  return (
    <section className="nr-page">
      <Link to="/catalog" className="nr-back">
        ← {t('detail.back')}
      </Link>
      <div className="nr-detail">
        <div className="nr-detail-visual">
          <span>{categoryLabel(item.category)}</span>
          <ProductImage
            slug={item.slug}
            imageUrl={item.image_url}
            alt={item.name}
            kind={deviceKind(item.category)}
            size="large"
          />
        </div>
        <div>
          <span className="nr-overline">{(item.brand ?? t('detail.brandFallback')).toUpperCase()}</span>
          <h1>{item.name}</h1>
          <p>{item.description}</p>
          <div className="nr-detail-price">{money(item.best_price)}</div>
          {item.best_price != null && (
            <div className="nr-conversion">
              {rate ? (
                <small>
                  ≈{' '}
                  {new Intl.NumberFormat(tag, { style: 'currency', currency: 'USD' }).format(
                    item.best_price / rate.rate,
                  )}{' '}
                  · {rate.provider} · {rate.date}
                </small>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    void api
                      .get<{ rate: number; provider: string; date: string }>('/currency/rates')
                      .then((r) => {
                        setRate(r.data);
                      })
                      .catch(() => {
                        setRateError(true);
                      });
                  }}
                >
                  {t('detail.usd')}
                </button>
              )}
              {rateError && !rate && <small>{t('detail.rateError')}</small>}
            </div>
          )}
          <p>{t('detail.offersCount', { n: item.offer_count })}</p>
          <button
            className="nr-primary"
            onClick={() => {
              if (!currentProfile()) {
                void navigate('/login');
                return;
              }
              setAlertOpen(!alertOpen);
              setNotice('');
            }}
          >
            {t('detail.alertBtn')}
          </button>
          {alertOpen && (
            <form
              className="nr-target"
              onSubmit={(event) => {
                event.preventDefault();
                void createAlert();
              }}
            >
              <label>
                {t('detail.alertPrompt')}
                <input
                  autoFocus
                  required
                  type="number"
                  min="1"
                  max="999999999999"
                  step="1"
                  value={limit}
                  onChange={(e) => {
                    setLimit(e.target.value);
                  }}
                />
              </label>
              <button className="nr-primary" disabled={submitting}>
                {t('detail.save')}
              </button>
            </form>
          )}
          {notice && <p role="status">{notice}</p>}
        </div>
      </div>
      {Object.entries(imageCredits).filter(([slug])=>slug===item.slug).map(([slug,c])=><small key={slug}>Foto · <a href={c.source}>{c.author}</a> · <a href={c.license}>Creative Commons</a></small>)}
      {item.slug==='apple-iphone-15-128gb' && <aside className="price-history"><strong>iPhone 15 · 128 GB · Black</strong><p>Modelni dökon sahifasida tekşiring</p><a href="https://asaxiy.uz/product/smartfon-apple-iphone-15-128gb-chernyy">Asaxiy</a> · <a href="https://olcha.uz/oz/product/view/apple-iphone-15-128gb-black">Olcha</a></aside>}
      <h2>{t('detail.offersTitle')}</h2>
      <div className="nr-offer-list">
        {item.offers.map((o) => (
          <div className="nr-offer" key={o.id}>
            <div>
              <strong>{o.store}</strong><small>Demo · {new Date(o.last_checked_at).toLocaleDateString(tag)}</small>
              <small>{o.availability === 'IN_STOCK' ? t('offer.available') : t('offer.unconfirmed')}</small>
            </div>
            <b>{money(o.price)}</b>
            <a href={o.external_url} target="_blank" rel="noreferrer">
              {t('offer.goStore')}
            </a>
          </div>
        ))}
      </div>
      <h2>{t('detail.historyTitle')}</h2><small>Demo · UZS</small>
      <PriceHistory key={item.id} product={item} />
    </section>
  );
}

export function ComparePage(): ReactElement {
  const t = useT();
  const money = useMoney();
  const categoryLabel = useCategoryLabel();
  const { items, failed, loading } = useProducts();
  const [selected, setSelected] = useState<number[]>([]);
  const chosen = items.filter((p) => selected.includes(p.id));
  const cheapest = Math.min(...chosen.map((p) => p.best_price ?? Number.MAX_SAFE_INTEGER));
  return (
    <section className="nr-page">
      <div className="nr-page-head">
        <span className="nr-overline">{t('compare.overline')}</span>
        <h1>{t('compare.title')}</h1>
        <p>{t('compare.sub')}</p>
      </div>
      <div className="nr-toolbar">
        <select
          disabled={selected.length >= 4 || loading}
          value=""
          onChange={(e) => {
            const productId = Number(e.target.value);
            if (productId && !selected.includes(productId) && selected.length < 4)
              setSelected([...selected, productId]);
          }}
        >
          <option value="">{t('compare.add')}</option>
          {items
            .filter((p) => !selected.includes(p.id))
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </select>
        <button
          className="nr-outline-link"
          onClick={() => {
            setSelected([]);
          }}
        >
          {t('compare.clear')}
        </button>
      </div>
      {failed ? (
        <p role="alert">{t('common.error.api')}</p>
      ) : loading ? (
        <p>{t('common.loading')}</p>
      ) : chosen.length === 0 ? (
        <div className="nr-empty-state">{t('compare.empty')}</div>
      ) : (
        <div className="nr-compare-grid">
          {chosen.map((p) => (
            <div
              className={`nr-compare-card${chosen.length > 1 && p.best_price === cheapest ? ' nr-compare-card--best' : ''}`}
              key={p.id}
            >
              <button
                aria-label="×"
                onClick={() => {
                  setSelected(selected.filter((x) => x !== p.id));
                }}
              >
                ×
              </button>
              <div className="nr-compare-visual">
                <ProductImage
                  slug={p.slug}
                  imageUrl={p.image_url}
                  alt={p.name}
                  kind={deviceKind(p.category)}
                />
              </div>
              {chosen.length > 1 && p.best_price === cheapest && (
                <span className="nr-compare-badge">{t('compare.cheapest')}</span>
              )}
              <small>{categoryLabel(p.category)}</small>
              <h3>{p.name}</h3>
              <strong>{money(p.best_price)}</strong>
              <p>{t('product.offers', { n: p.offer_count })}</p>
              <Link to={`/products/${String(p.id)}`}>{t('compare.details')} →</Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function FavoritesPage(): ReactElement {
  const t = useT();
  const { items, loading, failed } = useFavorites();
  if (!currentProfile()) return <Navigate to="/login" replace />;
  return (
    <section className="nr-page">
      <div className="nr-page-head">
        <h1>{t('fav.title')}</h1>
        <p>{t('fav.sub')}</p>
      </div>
      {failed && <p className="nr-alert">{t('common.error.api')}</p>}
      {loading && <p>{t('common.loading')}</p>}
      {!loading && !failed && !items.length && (
        <div className="nr-empty-state">
          {t('fav.empty')} <Link to="/catalog">{t('nav.catalog')}</Link>
        </div>
      )}
      <div className="nr-catalog-grid">
        {items.map((p) => (
          <ProductTile key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

export function AlertsPage(): ReactElement {
  const t = useT();
  const money = useMoney();
  const { items } = useProducts();
  const [rows, setRows] = useState<
    { id: number; product_id: number; target_price: number; currency: string; is_active: boolean }[]
  >([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    api
      .get<typeof rows>('/alerts')
      .then((r) => {
        setRows(r.data);
      })
      .catch(() => {
        setFailed(true);
      });
  }, []);
  return (
    <section className="nr-page">
      <div className="nr-page-head">
        <h1>{t('alerts.title')}</h1>
        <p>{t('alerts.sub')}</p>
      </div>
      {failed && <p className="nr-alert">{t('alerts.login')}</p>}
      <div className="nr-table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t('alerts.thId')}</th>
              <th>{t('alerts.thProduct')}</th>
              <th>{t('alerts.thTarget')}</th>
              <th>{t('alerts.thStatus')}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id}>
                <td>#{x.id}</td>
                <td>
                  <Link to={`/products/${String(x.product_id)}`}>
                    {items.find((p) => p.id === x.product_id)?.name ?? x.product_id}
                  </Link>
                </td>
                <td>{money(x.target_price)}</td>
                <td>{x.is_active ? t('alerts.active') : t('alerts.done')}</td>
                <td>
                  <button
                    onClick={() => {
                      void (async () => {
                        try {
                          await api.delete(`/alerts/${String(x.id)}`);
                          setRows((old) => old.filter((row) => row.id !== x.id));
                        } catch {
                          setFailed(true);
                        }
                      })();
                    }}
                  >
                    {t('alerts.delete')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function NotificationsPage(): ReactElement {
  const t = useT();
  const tag = useLocaleTag();
  const [failed, setFailed] = useState(false);
  const [rows, setRows] = useState<
    { id: number; title: string; body: string; is_read: boolean; created_at: string }[]
  >([]);
  useEffect(() => {
    api
      .get<typeof rows>('/notifications')
      .then((r) => {
        setRows(r.data);
      })
      .catch(() => {
        setFailed(true);
      });
  }, []);
  return (
    <section className="nr-page">
      <div className="nr-page-head">
        <h1>{t('notif.title')}</h1>
        <p>{t('notif.sub')}</p>
      </div>
      <div className="nr-notifications">
        {failed && <p role="alert">{t('common.error.api')}</p>}
        {rows.map((x) => (
          <article key={x.id}>
            <strong>{x.title}</strong>
            <p>{x.body}</p>
            <small>{new Date(x.created_at).toLocaleString(tag)}</small>
            {!x.is_read && (
              <button
                onClick={() => {
                  void (async () => {
                    try {
                      await api.patch(`/notifications/${String(x.id)}/read`);
                      setRows((old) => old.map((row) => (row.id === x.id ? { ...row, is_read: true } : row)));
                    } catch {
                      setFailed(true);
                    }
                  })();
                }}
              >
                {t('notif.read')}
              </button>
            )}
          </article>
        ))}
        {!failed && rows.length === 0 && <div className="nr-empty-state">{t('notif.empty')}</div>}
      </div>
    </section>
  );
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }): ReactElement {
  const t = useT();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  if (browserDemo) return <Navigate to="/dashboard" replace />;
  const submit = async (e: SyntheticEvent): Promise<void> => {
    e.preventDefault();
    setError('');
    try {
      const path = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login' ? { email, password } : { email, password, full_name: name };
      const r = await api.post<
        { mfa_required: true } | { access_token: string; user: { email: string; full_name: string } }
      >(path, payload);
      if ('mfa_required' in r.data) {
        setError(t('auth.admin'));
        return;
      }
      localStorage.setItem('nr_access_token', r.data.access_token);
      localStorage.setItem('nr_user', JSON.stringify(r.data.user));
      void navigate('/dashboard');
    } catch {
      setError(t('auth.error'));
    }
  };
  return (
    <section className="nr-auth">
      <form
        onSubmit={(e) => {
          void submit(e);
        }}
      >
        <span className="nr-overline">{t('auth.overline')}</span>
        <h1>{mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}</h1>
        {mode === 'register' && (
          <input
            required
            minLength={2}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
            }}
            placeholder={t('auth.name')}
          />
        )}
        <input
          required
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
          }}
          placeholder={t('auth.email')}
        />
        <input
          required
          minLength={8}
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
          }}
          placeholder={t('auth.password')}
        />
        {error && <p className="nr-alert nr-alert--error">{error}</p>}
        <button className="nr-primary">
          {mode === 'login' ? t('auth.loginBtn') : t('auth.registerBtn')}
        </button>
        <p>
          {mode === 'login' ? t('auth.noAccount') : t('auth.hasAccount')}{' '}
          <Link to={mode === 'login' ? '/register' : '/login'}>
            {mode === 'login' ? t('auth.toRegister') : t('auth.toLogin')}
          </Link>
        </p>
      </form>
    </section>
  );
}

export function DashboardPage(): ReactElement {
  const t = useT();
  const [user, setUser] = useState<{ full_name?: string; email?: string } | null>(null);
  useEffect(() => {
    api
      .get<NonNullable<typeof user>>('/auth/me')
      .then((r) => {
        setUser(r.data);
      })
      .catch(() => {
        setUser(null);
      });
  }, []);
  return (
    <section className="nr-page">
      <div className="nr-page-head">
        <span className="nr-overline">{t('dash.overline')}</span>
        <h1>{t('dash.title')}</h1>
        <p>
          {user ? t('dash.welcome', { name: user.full_name || user.email || '' }) : t('dash.loginPrompt')}
        </p>
      </div>
      {!user ? (
        <Link className="nr-primary nr-inline-button" to="/login">
          {t('nav.login')}
        </Link>
      ) : (
        <div className="nr-account-grid">
          <Link to="/favorites">♥ {t('dash.favorites')}</Link>
          <Link to="/alerts">⌁ {t('dash.alerts')}</Link>
          <Link to="/notifications">♧ {t('dash.notifications')}</Link>
          {!browserDemo && (
            <button
              onClick={() => {
                localStorage.removeItem('nr_access_token');
                localStorage.removeItem('nr_user');
                window.location.reload();
              }}
            >
              {t('dash.logout')}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
