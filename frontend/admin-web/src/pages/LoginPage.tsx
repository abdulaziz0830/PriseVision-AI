import { useState, type SyntheticEvent, type ReactElement } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { BrandMark } from '@/assets/BrandMark';
import { Button, Card, Input } from '@/components';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { FullPageSpinner } from '@/components/ProtectedRoute/FullPageSpinner';
import { useDocumentTitle } from '@/hooks';
import type { TranslationKey } from '@/i18n/translations';
import { useT } from '@/i18n/useT';
import { ROUTE_PATHS } from '@/routes/paths';
import { useAuthStore } from '@/stores/authStore';
import { toAuthError } from '@/services/authClient';
import './AuthPages.scss';

function loginErrorKey(status: number, code: string): TranslationKey {
  if (code === 'NOT_ADMIN') return 'login.error.notAdmin';
  if (status === 401) return 'login.error.invalid';
  if (status === 429) return 'login.error.rate';
  if (status === 0) return 'login.error.network';
  return 'login.error.generic';
}

export function LoginPage(): ReactElement {
  useDocumentTitle('Login — NarxRadar AI Admin');
  const t = useT();
  const status = useAuthStore((state) => state.status);
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (status === 'initializing') return <FullPageSpinner />;
  if (status === 'authenticated') return <Navigate replace to={ROUTE_PATHS.DASHBOARD} />;
  if (status === 'mfa_required') return <Navigate replace to={ROUTE_PATHS.MFA_VERIFY} />;

  const submit = async (event: SyntheticEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorKey(null);
    try {
      await login(email, password);
      setPassword('');
    } catch (error) {
      const normalized = toAuthError(error);
      setErrorKey(loginErrorKey(normalized.status, normalized.code));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="nr-auth">
      <div className="nr-auth__lang">
        <LanguageSwitcher />
      </div>
      <Card variant="elevated" padding="lg" className="nr-auth__card">
        <div className="nr-auth__brand">
          <BrandMark size={40} />
          <span className="nr-auth__eyebrow">{t('login.eyebrow')}</span>
          <h1 className="nr-auth__title">{t('login.title')}</h1>
          <p className="nr-auth__subtitle">{t('login.subtitle')}</p>
        </div>

        <form
          className="nr-auth__form"
          onSubmit={(event) => {
            void submit(event);
          }}
          noValidate={false}
        >
          <Input
            type="email"
            name="email"
            label={t('login.email')}
            autoComplete="username"
            inputMode="email"
            required
            autoFocus
            leftIcon={<Mail size={16} />}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
            }}
          />
          <Input
            type={showPassword ? 'text' : 'password'}
            name="password"
            label={t('login.password')}
            autoComplete="current-password"
            required
            leftIcon={<Lock size={16} />}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
            }}
            rightAddon={
              <button
                type="button"
                className="nr-auth__icon-btn"
                aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
                onClick={() => {
                  setShowPassword((value) => !value);
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
          />

          {errorKey ? (
            <p className="nr-auth__error" role="alert">
              {t(errorKey)}
            </p>
          ) : null}

          <Button type="submit" fullWidth isLoading={submitting} disabled={!email || !password}>
            {t('login.submit')}
          </Button>
        </form>

        <p className="nr-auth__secure">
          <ShieldCheck size={14} aria-hidden="true" /> {t('login.secure')}
        </p>
      </Card>
    </main>
  );
}
