import { useEffect, useState, type SyntheticEvent, type ReactElement } from 'react';
import { Check, Copy, Download, KeyRound, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Navigate } from 'react-router-dom';
import { BrandMark } from '@/assets/BrandMark';
import { Button, Card, Input } from '@/components';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { FullPageSpinner } from '@/components/ProtectedRoute/FullPageSpinner';
import { useDocumentTitle } from '@/hooks';
import type { TranslationKey } from '@/i18n/translations';
import { useT } from '@/i18n/useT';
import { ROUTE_PATHS } from '@/routes/paths';
import { toAuthError } from '@/services/authClient';
import { useAuthStore } from '@/stores/authStore';
import './AuthPages.scss';

function mfaErrorKey(status: number, code: string): TranslationKey {
  if (code === 'MFA_SESSION_EXPIRED') return 'mfa.error.expired';
  if (status === 401) return 'mfa.error.invalid';
  if (status === 429) return 'mfa.error.rate';
  if (status === 0) return 'mfa.error.network';
  return 'mfa.error.generic';
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

function downloadRecoveryCodes(email: string, codes: string[]): void {
  const body = [`NarxRadar AI — recovery codes for ${email}`, 'Each code can be used once.', '', ...codes, ''].join('\n');
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'narxradar-recovery-codes.txt';
  link.click();
  URL.revokeObjectURL(url);
}

export function MfaVerifyPage(): ReactElement {
  useDocumentTitle('MFA — NarxRadar AI Admin');
  const t = useT();
  const status = useAuthStore((state) => state.status);
  const mfaConfigured = useAuthStore((state) => state.mfaConfigured);
  const mfaSetup = useAuthStore((state) => state.mfaSetup);
  const loadMfaSetup = useAuthStore((state) => state.loadMfaSetup);
  const verifyMfa = useAuthStore((state) => state.verifyMfa);
  const clearSession = useAuthStore((state) => state.clearSession);

  const [code, setCode] = useState('');
  const [useRecovery, setUseRecovery] = useState(false);
  const [savedCodes, setSavedCodes] = useState(false);
  const [copied, setCopied] = useState<'secret' | 'codes' | null>(null);
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);
  const [setupFailed, setSetupFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const needsSetup = status === 'mfa_required' && !mfaConfigured;

  useEffect(() => {
    if (!needsSetup || mfaSetup) return;
    let cancelled = false;
    setSetupFailed(false);
    loadMfaSetup().catch(() => {
      if (!cancelled) setSetupFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [needsSetup, mfaSetup, loadMfaSetup]);

  if (status === 'initializing') return <FullPageSpinner />;
  if (status === 'authenticated') return <Navigate replace to={ROUTE_PATHS.DASHBOARD} />;
  if (status === 'unauthenticated') return <Navigate replace to={ROUTE_PATHS.LOGIN} />;

  const recoveryMode = !needsSetup && useRecovery;
  const sanitized = recoveryMode ? code.trim() : code.replace(/\D/g, '');
  const codeValid = recoveryMode ? sanitized.length >= 8 : sanitized.length === 6;
  const setupReady = !needsSetup || (mfaSetup !== null && savedCodes);

  const submit = async (event: SyntheticEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (submitting || !codeValid || !setupReady) return;
    setSubmitting(true);
    setErrorKey(null);
    try {
      await verifyMfa(sanitized);
    } catch (error) {
      const normalized = toAuthError(error);
      setErrorKey(mfaErrorKey(normalized.status, normalized.code));
      setCode('');
    } finally {
      setSubmitting(false);
    }
  };

  const flashCopied = async (kind: 'secret' | 'codes', value: string): Promise<void> => {
    if (await copyText(value)) {
      setCopied(kind);
      window.setTimeout(() => {
        setCopied(null);
      }, 1800);
    }
  };

  return (
    <main className="nr-auth">
      <div className="nr-auth__lang">
        <LanguageSwitcher />
      </div>
      <Card variant="elevated" padding="lg" className={['nr-auth__card', needsSetup ? 'nr-auth__card--wide' : ''].filter(Boolean).join(' ')}>
        <div className="nr-auth__brand">
          <BrandMark size={40} />
          <span className="nr-auth__eyebrow">
            <ShieldCheck size={14} aria-hidden="true" /> MFA
          </span>
          <h1 className="nr-auth__title">{t('mfa.title')}</h1>
          <p className="nr-auth__subtitle">{needsSetup ? t('mfa.setupSubtitle') : t('mfa.verifySubtitle')}</p>
        </div>

        {needsSetup ? (
          <section className="nr-auth__setup" aria-live="polite">
            {mfaSetup ? (
              <>
                <h2 className="nr-auth__step">{t('mfa.step1')}</h2>
                <p className="nr-auth__hint">{t('mfa.step1Hint')}</p>
                <div className="nr-auth__qr">
                  <QRCodeSVG value={mfaSetup.otpauth_uri} size={176} marginSize={2} level="M" bgColor="#FEFEFE" fgColor="#171717" />
                </div>
                <div className="nr-auth__secret">
                  <span className="nr-auth__hint">{t('mfa.manualKey')}</span>
                  <div className="nr-auth__secret-row">
                    <code className="nr-mono">{mfaSetup.secret}</code>
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={copied === 'secret' ? <Check size={14} /> : <Copy size={14} />}
                      onClick={() => {
                        void flashCopied('secret', mfaSetup.secret);
                      }}
                    >
                      {copied === 'secret' ? t('mfa.copied') : t('mfa.copy')}
                    </Button>
                  </div>
                </div>

                <h2 className="nr-auth__step">{t('mfa.step2')}</h2>
                <p className="nr-auth__hint">{t('mfa.recoveryWarn')}</p>
                <ul className="nr-auth__codes nr-mono">
                  {mfaSetup.recovery_codes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="nr-auth__actions">
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={copied === 'codes' ? <Check size={14} /> : <Copy size={14} />}
                    onClick={() => {
                      void flashCopied('codes', mfaSetup.recovery_codes.join('\n'));
                    }}
                  >
                    {copied === 'codes' ? t('mfa.copied') : t('mfa.copy')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Download size={14} />}
                    onClick={() => {
                      downloadRecoveryCodes(useAuthStore.getState().user?.email ?? 'admin', mfaSetup.recovery_codes);
                    }}
                  >
                    {t('mfa.download')}
                  </Button>
                </div>
                <label className="nr-auth__check">
                  <input
                    type="checkbox"
                    checked={savedCodes}
                    onChange={(event) => {
                      setSavedCodes(event.target.checked);
                    }}
                  />
                  <span>{t('mfa.saved')}</span>
                </label>
                <h2 className="nr-auth__step">{t('mfa.step3')}</h2>
              </>
            ) : setupFailed ? (
              <div className="nr-auth__setup-state">
                <p className="nr-auth__error" role="alert">
                  {t('mfa.setupError')}
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSetupFailed(false);
                    loadMfaSetup().catch(() => {
                      setSetupFailed(true);
                    });
                  }}
                >
                  {t('mfa.retry')}
                </Button>
              </div>
            ) : (
              <div className="nr-auth__setup-state" role="status">
                <span className="nr-auth__spinner" aria-hidden="true" />
                <span>{t('mfa.setupLoading')}</span>
              </div>
            )}
          </section>
        ) : null}

        <form
          className="nr-auth__form"
          onSubmit={(event) => {
            void submit(event);
          }}
        >
          <Input
            name="code"
            label={recoveryMode ? t('mfa.recoveryCode') : t('mfa.code')}
            leftIcon={<KeyRound size={16} />}
            className="nr-auth__code-input"
            inputMode={recoveryMode ? 'text' : 'numeric'}
            autoComplete="one-time-code"
            maxLength={recoveryMode ? 24 : 7}
            placeholder={recoveryMode ? 'XXXXX-XXXXX' : '123456'}
            autoFocus={!needsSetup}
            disabled={needsSetup && !mfaSetup}
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
            }}
          />

          {errorKey ? (
            <p className="nr-auth__error" role="alert">
              {t(errorKey)}
            </p>
          ) : null}

          <Button type="submit" fullWidth isLoading={submitting} disabled={!codeValid || !setupReady}>
            {t('mfa.verify')}
          </Button>
        </form>

        <div className="nr-auth__links">
          {!needsSetup ? (
            <button
              type="button"
              className="nr-auth__link"
              onClick={() => {
                setUseRecovery((value) => !value);
                setCode('');
                setErrorKey(null);
              }}
            >
              {useRecovery ? t('mfa.useTotp') : t('mfa.useRecovery')}
            </button>
          ) : null}
          <button type="button" className="nr-auth__link" onClick={clearSession}>
            {t('mfa.back')}
          </button>
        </div>
      </Card>
    </main>
  );
}
