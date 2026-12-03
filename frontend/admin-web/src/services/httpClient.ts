import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '@/services/authClient';
import { useAuthStore } from '@/stores/authStore';
import type { ApiError } from '@/types/api';

interface RawErrorPayload {
  code?: string;
  message?: string;
  detail?: string | { code?: string; message?: string };
  details?: Record<string, string[]>;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const NO_REFRESH_PATHS = ['/auth/refresh', '/auth/login', '/auth/logout', '/admin/mfa/'];

function detailMessage(detail: RawErrorPayload['detail']): string | undefined {
  if (typeof detail === 'string') return detail;
  return detail?.message;
}

function normalizeAxiosError(error: AxiosError<RawErrorPayload>): ApiError {
  const status = error.response?.status ?? 0;
  const payload = error.response?.data;

  const normalized: ApiError = {
    status,
    code: payload?.code ?? (status === 0 ? 'NETWORK_ERROR' : `HTTP_${String(status)}`),
    message: payload?.message ?? detailMessage(payload?.detail) ?? error.message,
  };

  if (payload?.details) {
    normalized.details = payload.details;
  }

  return normalized;
}

/**
 * Authenticated API client for the admin console.
 *  - withCredentials: the HttpOnly refresh cookie travels with every request
 *  - request interceptor: Authorization: Bearer <access token from memory>
 *  - response interceptor: on 401 try ONE silent refresh and replay the request; on failure log out
 */
export const httpClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Client-App': 'admin-web',
  },
});

httpClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError<RawErrorPayload>(error)) {
      return Promise.reject(error instanceof Error ? error : new Error('Unknown HTTP client failure'));
    }

    const original = error.config as RetriableConfig | undefined;
    const requestUrl = original?.url ?? '';
    const wasAuthenticated = Boolean(original?.headers.Authorization);
    const skipRefresh = NO_REFRESH_PATHS.some((path) => requestUrl.includes(path));

    if (error.response?.status === 401 && original && !original._retry && wasAuthenticated && !skipRefresh) {
      original._retry = true;
      const newToken = await useAuthStore.getState().refreshSession();
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return httpClient(original);
      }
      // Refresh failed: end the session. ProtectedRoute then redirects to /login.
      void useAuthStore.getState().logout();
    }

    const normalized = normalizeAxiosError(error);
    return Promise.reject(new Error(normalized.message, { cause: normalized }));
  },
);
