// Orígenes del captcha que la CSP necesita: el servidor de guardian (`CAPTCHA_FRAME_ORIGIN`) y el
// proveedor externo que se dibuja en la página (`CAPTCHA_PROVIDER_ORIGINS`, modo `host`). Son variables de
// la Web para que `proxy.ts` no consulte al backend en cada página.

const DEFAULT_PROVIDER_ORIGINS = ['https://challenges.cloudflare.com'];

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Solo un origen `https` sin ruta (`http` en loopback). Cualquier otra cosa devuelve `null`. */
export function parseCaptchaFrameOrigin(
  raw: string | undefined,
): string | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    const secure =
      url.protocol === 'https:' ||
      (url.protocol === 'http:' && LOOPBACK_HOSTS.has(url.hostname));
    // Sin comodines, credenciales, ruta ni consulta: el valor entra tal cual en la política.
    const bare =
      !url.hostname.includes('*') &&
      !url.username &&
      !url.password &&
      url.pathname === '/' &&
      !url.search &&
      !url.hash;
    return secure && bare ? url.origin : null;
  } catch {
    return null;
  }
}

function providerEntries(raw: string | undefined): string[] {
  return (raw ?? '').split(/[\s,]+/).filter(Boolean);
}

/**
 * Orígenes del proveedor externo (separados por comas o espacios), con las mismas reglas que
 * `CAPTCHA_FRAME_ORIGIN`. Vacío: Turnstile. Un valor inválido se descarta y no reactiva el default.
 */
export function parseCaptchaProviderOrigins(raw: string | undefined): string[] {
  const entries = providerEntries(raw);
  if (entries.length === 0) return [...DEFAULT_PROVIDER_ORIGINS];
  return entries.flatMap((entry) => parseCaptchaFrameOrigin(entry) ?? []);
}

/** Avisos que conviene mostrar al arrancar el servidor. */
export function captchaFrameOriginWarnings(raw: string | undefined): string[] {
  return raw?.trim() && !parseCaptchaFrameOrigin(raw)
    ? [`CAPTCHA_FRAME_ORIGIN: se ignora el valor inválido ${raw.trim()}`]
    : [];
}

export function captchaProviderOriginWarnings(
  raw: string | undefined,
): string[] {
  return providerEntries(raw)
    .filter((entry) => !parseCaptchaFrameOrigin(entry))
    .map(
      (entry) =>
        `CAPTCHA_PROVIDER_ORIGINS: se ignora el valor inválido ${entry}`,
    );
}
