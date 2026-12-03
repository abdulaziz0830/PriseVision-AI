import axios from 'axios';

export const browserDemo = import.meta.env.VITE_BROWSER_DEMO === 'true';
export const currentProfile = () => (browserDemo ? 'local-demo' : localStorage.getItem('nr_access_token'));
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
export const api = axios.create({
  baseURL: API_URL,
  timeout: 12000,
  adapter: browserDemo
    ? async (config) => (await import('../demo/adapter')).browserAdapter(config)
    : undefined,
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nr_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      !browserDemo &&
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.headers.Authorization &&
      !error.config.url?.startsWith('/auth/login')
    ) {
      localStorage.removeItem('nr_access_token');
      localStorage.removeItem('nr_user');
      window.location.assign('/login');
    }
    return Promise.reject(error instanceof Error ? error : new Error(String(error)));
  },
);
export type Offer = {
  id: number;
  store: string;
  price: number;
  currency: string;
  external_url: string;
  availability: string;
  last_checked_at: string;
};
export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  category?: string;
  brand?: string;
  offers: Offer[];
  best_price: number | null;
  offer_count: number;
  price_history?: { price: number; currency: string; recorded_at: string }[];
};
export const money = (value: number | null | undefined) =>
  value == null ? 'Narx mavjud emas' : `${new Intl.NumberFormat('uz-UZ').format(value)} so‘m`;
