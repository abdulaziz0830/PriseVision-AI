import { httpClient } from '@/services/httpClient';

/** Authenticated client used by the admin pages (Bearer token + silent refresh). */
export const adminApi = httpClient;
