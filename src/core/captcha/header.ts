export const CAPTCHA_HEADER = 'X-Captcha-Token';

// Cota del token de guardian (GCT-1): algo más largo no es un token.
const MAX_TOKEN_LENGTH = 4096;

/** Cabecera de captcha lista para un `fetch`; sin token (o con uno imposible) no agrega nada. */
export function captchaHeaders(
  token: string | null | undefined,
): Record<string, string> {
  return token && token.length <= MAX_TOKEN_LENGTH
    ? { [CAPTCHA_HEADER]: token }
    : {};
}
