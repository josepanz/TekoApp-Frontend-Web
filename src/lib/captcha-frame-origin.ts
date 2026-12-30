// Origen del servidor de captcha (`CAPTCHA_FRAME_ORIGIN`): el único que la CSP agrega a `frame-src` para
// el widget. Es una variable de la Web para que `proxy.ts` no consulte al backend en cada página.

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

/** Avisos que conviene mostrar al arrancar el servidor. */
export function captchaFrameOriginWarnings(raw: string | undefined): string[] {
  return raw?.trim() && !parseCaptchaFrameOrigin(raw)
    ? [`CAPTCHA_FRAME_ORIGIN: se ignora el valor inválido ${raw.trim()}`]
    : [];
}
