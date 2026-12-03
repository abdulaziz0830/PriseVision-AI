import { create } from 'zustand';
import { authApi } from '@/services/authApi';
import { toAuthError } from '@/services/authClient';
import { queryClient } from '@/services/queryClient';
import { AuthError, type AuthStatus, type AuthUser, type MfaSetupData } from '@/types/auth';

interface AuthState {
  user: AuthUser | null;
  /** Kept in memory ONLY (never localStorage/sessionStorage) to limit XSS exposure. */
  accessToken: string | null;
  mfaTempToken: string | null;
  mfaConfigured: boolean;
  mfaSetup: MfaSetupData | null;
  status: AuthStatus;
  initializeAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loadMfaSetup: () => Promise<void>;
  verifyMfa: (code: string) => Promise<void>;
  refreshSession: () => Promise<string | null>;
  logout: () => Promise<void>;
  clearSession: () => void;
}

const EMPTY_SESSION = {
  user: null,
  accessToken: null,
  mfaTempToken: null,
  mfaConfigured: false,
  mfaSetup: null,
} as const;

// Single-flight guards: React StrictMode double-invokes effects, and several 401s can fire at once.
// Refresh tokens rotate on every use, so two parallel refreshes would look like token theft to the API.
let refreshInFlight: Promise<string | null> | null = null;
let initInFlight: Promise<void> | null = null;
let setupInFlight: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  ...EMPTY_SESSION,
  status: 'initializing',

  refreshSession: () => {
    const promise = refreshInFlight ?? (refreshInFlight = (async () => {
      try {
        const data = await authApi.refresh();
        if (!data.user.roles.includes('ADMIN')) {
          return null;
        }
        set({ user: data.user, accessToken: data.access_token, mfaTempToken: null, mfaSetup: null, status: 'authenticated' });
        return data.access_token;
      } catch {
        return null;
      } finally {
        refreshInFlight = null;
      }
    })());
    return promise;
  },

  initializeAuth: () => {
    const promise = initInFlight ?? (initInFlight = (async () => {
      try {
        const token = await get().refreshSession();
        if (token === null) {
          set({ ...EMPTY_SESSION, status: 'unauthenticated' });
          return;
        }
        // Confirm the session against /auth/me with the fresh access token.
        const user = await authApi.me(token);
        set({ user, status: 'authenticated' });
      } catch {
        set({ ...EMPTY_SESSION, status: 'unauthenticated' });
      } finally {
        initInFlight = null;
      }
    })());
    return promise;
  },

  login: async (email, password) => {
    try {
      const data = await authApi.login(email.trim(), password);
      if ('mfa_required' in data) {
        set({
          ...EMPTY_SESSION,
          mfaTempToken: data.temp_token,
          mfaConfigured: data.mfa_configured,
          status: 'mfa_required',
        });
        return;
      }
      // A normal USER account signed in through the admin form: never keep its token.
      throw new AuthError(403, 'NOT_ADMIN', 'Administrator permission required');
    } catch (error) {
      throw toAuthError(error);
    }
  },

  loadMfaSetup: () => {
    const { mfaTempToken, mfaSetup } = get();
    if (mfaSetup) return Promise.resolve();
    if (!mfaTempToken) return Promise.reject(new AuthError(401, 'MFA_SESSION_EXPIRED', 'MFA session missing'));
    const promise = setupInFlight ?? (setupInFlight = (async () => {
      try {
        const data = await authApi.mfaSetup(mfaTempToken);
        set({ mfaSetup: data });
      } catch (error) {
        const normalized = toAuthError(error);
        if (normalized.status === 409) {
          // MFA already configured on the server: switch the UI to the code-entry mode.
          set({ mfaConfigured: true, mfaSetup: null });
          return;
        }
        if (normalized.code === 'MFA_SESSION_EXPIRED') {
          set({ ...EMPTY_SESSION, status: 'unauthenticated' });
        }
        throw normalized;
      } finally {
        setupInFlight = null;
      }
    })());
    return promise;
  },

  verifyMfa: async (code) => {
    const { mfaTempToken } = get();
    if (!mfaTempToken) {
      set({ ...EMPTY_SESSION, status: 'unauthenticated' });
      throw new AuthError(401, 'MFA_SESSION_EXPIRED', 'MFA session missing');
    }
    try {
      const data = await authApi.mfaVerify(mfaTempToken, code);
      if (!data.user.roles.includes('ADMIN')) {
        throw new AuthError(403, 'NOT_ADMIN', 'Administrator permission required');
      }
      set({ user: data.user, accessToken: data.access_token, mfaTempToken: null, mfaSetup: null, status: 'authenticated' });
    } catch (error) {
      const normalized = toAuthError(error);
      if (normalized.code === 'MFA_SESSION_EXPIRED') {
        set({ ...EMPTY_SESSION, status: 'unauthenticated' });
      }
      throw normalized;
    }
  },

  logout: async () => {
    const { accessToken } = get();
    try {
      await authApi.logout(accessToken);
    } catch {
      // The server session may already be gone; the local state is cleared regardless.
    } finally {
      get().clearSession();
    }
  },

  clearSession: () => {
    queryClient.clear();
    set({ ...EMPTY_SESSION, status: 'unauthenticated' });
  },
}));
