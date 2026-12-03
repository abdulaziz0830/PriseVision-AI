import axios, { isAxiosError } from 'axios';
import { AuthError } from '@/types/auth';

export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ?? import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1';

/**
 * Plain axios instance for /auth and /admin/mfa calls.
 * It has NO interceptors, so the refresh logic can never recurse into itself.
 * withCredentials is required so the HttpOnly refresh cookie is sent and stored.
 */
export const authClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Client-App': 'admin-web' },
});

interface DetailObject {
  code?: string;
  message?: string;
}

interface ErrorBody {
  detail?: string | DetailObject;
}

export function toAuthError(error: unknown): AuthError {
  if (error instanceof AuthError) return error;
  if (isAxiosError<ErrorBody>(error)) {
    const status = error.response?.status ?? 0;
    const detail = error.response?.data.detail;
    if (detail && typeof detail === 'object') {
      return new AuthError(status, detail.code ?? `HTTP_${String(status)}`, detail.message ?? 'Request failed');
    }
    const fallbackCode = status === 0 ? 'NETWORK_ERROR' : `HTTP_${String(status)}`;
    return new AuthError(status, fallbackCode, typeof detail === 'string' ? detail : error.message);
  }
  return new AuthError(0, 'UNKNOWN', error instanceof Error ? error.message : 'Unknown error');
}
