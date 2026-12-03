export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: string;
  roles: string[];
}

export type AuthStatus = 'initializing' | 'unauthenticated' | 'mfa_required' | 'authenticated';

export interface LoginMfaRequiredResponse {
  mfa_required: true;
  mfa_configured: boolean;
  temp_token: string;
}

export interface LoginTokenResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export type LoginResponse = LoginMfaRequiredResponse | LoginTokenResponse;

export interface MfaSetupData {
  otpauth_uri: string;
  secret: string;
  recovery_codes: string[];
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

/** Normalised error thrown by the auth service. */
export class AuthError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
    this.code = code;
  }
}
