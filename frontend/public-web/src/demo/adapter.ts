import type { AxiosAdapter } from 'axios';
import catalog from './catalog.json';

// Standalone presentation mode has one local demo profile. Full account management runs in FastAPI.
type Alert = { id: number; product_id: number; target_price: number; currency: string; is_active: boolean };
type Notice = { id: number; title: string; body: string; is_read: boolean; created_at: string };
type State = { favorites: number[]; alerts: Alert[]; notifications: Notice[]; nextId: number };
const storageKey = 'nr_browser_demo_v1';

function load(): State {
  const raw = localStorage.getItem(storageKey);
  return raw ? (JSON.parse(raw) as State) : { favorites: [], alerts: [], notifications: [], nextId: 1 };
}

export const browserAdapter: AxiosAdapter = (config) => {
  const path = config.url ?? '';
  const method = config.method;
  const state = load();
  const id = Number(path.split('/').at(-1));
  let data: unknown;
  if (path === '/products') data = catalog;
  else if (path.startsWith('/products/')) data = catalog.find((p) => p.id === id);
  else if (path === '/currency/rates')
    data = { rate: 12500, provider: 'DEMO · 1 USD = 12 500 UZS', date: '2026-12-02' };
  else if (path === '/auth/me') data = { full_name: 'Demo', email: '' };
  else if (path === '/favorites') data = catalog.filter((p) => state.favorites.includes(p.id));
  else if (path.startsWith('/favorites/') && catalog.some((p) => p.id === id)) {
    state.favorites = state.favorites.filter((p) => p !== id);
    if (method === 'post') state.favorites.push(id);
    data = { saved: method === 'post' };
  } else if (path === '/alerts' && method === 'post') {
    const body = JSON.parse(String(config.data)) as Pick<Alert, 'product_id' | 'target_price'>;
    const product = catalog.find((p) => p.id === body.product_id);
    if (!product || !Number.isFinite(body.target_price) || body.target_price <= 0)
      throw Error('Invalid alert');
    const active = product.best_price > body.target_price;
    const alert = { ...body, currency: 'UZS', is_active: active, id: state.nextId++ };
    state.alerts.unshift(alert);
    if (!active)
      state.notifications.unshift({
        id: state.nextId++,
        title: product.name,
        body: product.best_price.toLocaleString() + ' UZS',
        is_read: false,
        created_at: new Date().toISOString(),
      });
    data = alert;
  } else if (path === '/alerts') data = state.alerts;
  else if (path.startsWith('/alerts/') && method === 'delete') {
    state.alerts = state.alerts.filter((row) => row.id !== id);
    data = { deleted: true };
  } else if (path === '/notifications') data = state.notifications;
  else if (path.startsWith('/notifications/') && method === 'patch') {
    const notice = state.notifications.find((row) => row.id === Number(path.split('/')[2]));
    if (notice) notice.is_read = true;
    data = { read: true };
  }
  if (data === undefined) throw Error('Demo record not found');
  if (method !== 'get') localStorage.setItem(storageKey, JSON.stringify(state));
  return Promise.resolve({ data, status: 200, statusText: 'OK', headers: {}, config });
};
