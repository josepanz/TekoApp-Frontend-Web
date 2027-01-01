import type { useTranslations } from 'next-intl';
import { ApiError } from '@/core/api-client/errors';

export type MfaTranslator = ReturnType<typeof useTranslations<'mfa'>>;

/** Texto para los errores de las operaciones de MFA; `null` sin error. */
export function mfaErrorMessage(
  t: MfaTranslator,
  error: unknown,
): string | null {
  if (!error) return null;
  if (!(error instanceof ApiError)) return t('errors.generic');
  switch (error.errorCode) {
    case 'MFA_INVALID_CREDENTIALS':
      return t('errors.invalidCredentials');
    case 'MFA_INVALID_CODE':
      return t('errors.invalidCode');
    case 'MFA_ALREADY_ENABLED':
      return t('errors.alreadyEnabled');
    case 'MFA_NOT_PENDING':
      return t('errors.notPending');
    case 'MFA_NOT_ENABLED':
      return t('errors.notEnabled');
    case 'MFA_UNAVAILABLE':
      return t('errors.unavailable');
  }
  if (error.status === 429) {
    const seconds = error.retryAfter;
    return seconds && seconds > 0
      ? t('errors.tooManyMinutes', { minutes: Math.ceil(seconds / 60) })
      : t('errors.tooMany');
  }
  return t('errors.generic');
}
