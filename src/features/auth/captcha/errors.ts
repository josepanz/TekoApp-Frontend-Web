import { ApiError } from '@/core/api-client/errors';

const KEYS = {
  CAPTCHA_REQUIRED: 'required',
  CAPTCHA_UNAVAILABLE: 'unavailable',
} as const;

/** Clave de `auth.captcha.*` si el error es del captcha; `null` en cualquier otro caso. */
export function captchaErrorKey(
  error: unknown,
): (typeof KEYS)[keyof typeof KEYS] | null {
  if (!(error instanceof ApiError) || !error.errorCode) return null;
  return Object.hasOwn(KEYS, error.errorCode)
    ? KEYS[error.errorCode as keyof typeof KEYS]
    : null;
}
