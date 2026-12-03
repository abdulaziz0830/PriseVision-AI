import axios, { type AxiosError, type AxiosInstance } from 'axios';
import type { ApiError } from '@/types/api';

interface RawErrorPayload {
  code?: string;
  message?: string;
  detail?: string;
  details?: Record<string, string[]>;
}

function normalizeAxiosError(error: AxiosError<RawErrorPayload>): ApiError {
  const status = error.response?.status ?? 0;
  const payload = error.response?.data;

  const baseError: ApiError = {
    status,
    code: payload?.code ?? (status === 0 ? 'NETWORK_ERROR' : `HTTP_${String(status)}`),
    message:
      payload?.message ??
      payload?.detail ??
      error.message,
  };

  if (payload?.details) {
    baseError.details = payload.details;
  }

  return baseError;
}

export const httpClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Client-App': 'public-web',
  },
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<RawErrorPayload>(error)) {
      return Promise.reject(new Error(normalizeAxiosError(error).message, { cause: normalizeAxiosError(error) }));
    }
    return Promise.reject(
      error instanceof Error ? error : new Error('Unknown HTTP client failure'),
    );
  },
);
