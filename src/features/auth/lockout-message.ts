import type { useTranslations } from 'next-intl';
import type { ApiError } from '@/core/api-client/errors';

type LoginTranslator = ReturnType<typeof useTranslations<'auth.login'>>;

/** Bloqueo temporal por intentos fallidos (429): dice cuánto esperar; `null` si es otro error. */
export function lockoutMessage(
  t: LoginTranslator,
  error: ApiError,
): string | null {
  if (
    error.status !== 429 ||
    error.errorCode !== 'ACCOUNT_TEMPORARILY_LOCKED'
  ) {
    return null;
  }
  const seconds = error.retryAfter;
  if (seconds === undefined || seconds <= 0) return t('accountLocked');
  return seconds < 60
    ? t('accountLockedSeconds', { seconds })
    : t('accountLockedMinutes', { minutes: Math.ceil(seconds / 60) });
}
