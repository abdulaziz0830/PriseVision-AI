import { authClient } from '@/services/authClient';
import type { AuthUser, LoginResponse, MfaSetupData, TokenResponse } from '@/types/auth';

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const { data } = await authClient.post<LoginResponse>('/auth/login', { email, password });
    return data;
  },
  async mfaSetup(tempToken: string): Promise<MfaSetupData> {
    const { data } = await authClient.post<MfaSetupData>('/admin/mfa/setup', { temp_token: tempToken });
    return data;
  },
  async mfaVerify(tempToken: string, code: string): Promise<TokenResponse> {
    const { data } = await authClient.post<TokenResponse>('/admin/mfa/verify', { temp_token: tempToken, code });
    return data;
  },
  async refresh(): Promise<TokenResponse> {
    const { data } = await authClient.post<TokenResponse>('/auth/refresh');
    return data;
  },
  async me(accessToken: string): Promise<AuthUser> {
    const { data } = await authClient.get<AuthUser>('/auth/me', { headers: { Authorization: `Bearer ${accessToken}` } });
    return data;
  },
  async logout(accessToken: string | null): Promise<void> {
    await authClient.post('/auth/logout', null, accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined);
  },
};
