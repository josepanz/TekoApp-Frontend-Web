// Headers de seguridad de la Web.
//
// Los estáticos (nosniff, Referrer-Policy, Permissions-Policy, HSTS, X-Frame-Options) los aplica
// `next.config.ts` a todas las rutas. La CSP, en cambio, se arma POR REQUEST en `proxy.ts`: sus orígenes
// (backend del WebSocket) salen de variables de entorno de runtime, y `headers()` de next.config se evalúa
// en el build — en un contenedor esas variables no existen todavía.
//
// CSP en modo BLOQUEO (`Content-Security-Policy`; antes Report-Only, A.6). Límites conocidos:
// - `script-src` mantiene `'unsafe-inline'`: Next inyecta los scripts de arranque inline y un nonce exige
//   renderizado dinámico de TODAS las rutas (las páginas estáticas, como /login, no pueden llevar nonce).
//   Queda como mejora futura; sin `'unsafe-eval'` en producción.
// - `frame-src` y `form-action` solo permiten los orígenes de `PAYMENT_GATEWAY_ORIGINS` (deben coincidir con
//   el `checkoutOrigin` que informa el backend) y el origen del backend (donde vive el proveedor fake de
//   e2e/local). Sin configuración, una pasarela externa queda bloqueada.
// - El captcha (guardian) corre en un iframe propio: `frame-src` hacia `CAPTCHA_FRAME_ORIGIN`. Con el sitio en
//   `providerRender: "host"` el proveedor externo (Turnstile/reCAPTCHA) se dibuja en la página de la Web, así
//   que sus orígenes (`CAPTCHA_PROVIDER_ORIGINS`) entran en `script-src` y `frame-src`. Solo con captcha
//   configurado.
// - No hay endpoint de reportes (`report-uri`/`report-to`) en la Web: nunca existió.
import {
  parseCaptchaFrameOrigin,
  parseCaptchaProviderOrigins,
} from './captcha-frame-origin';
import { parseGatewayOrigins } from './payment-gateway-origins';

export interface HeaderEntry {
  key: string;
  value: string;
}

export interface CspOptions {
  isDev: boolean;
  /** `BACKEND_SOCKET_URL`: origen del backend (socket.io `/locations`, proveedor fake de checkout). */
  backendOrigin?: string;
  /**
   * `CSP_EXTRA_IMG_SRC`: orígenes extra (separados por espacios) para `img-src`. Las imágenes salen de S3 por
   * URL presignada (https); en e2e/local el almacenamiento es MinIO por http y hay que declararlo.
   */
  extraImgSrc?: string;
  /** `PAYMENT_GATEWAY_ORIGINS`: orígenes de la pasarela, separados por comas. */
  gatewayOrigins?: string;
  /** `CAPTCHA_FRAME_ORIGIN`: origen del servidor de captcha. */
  captchaOrigin?: string;
  /** `CAPTCHA_PROVIDER_ORIGINS`: orígenes del proveedor externo; se ignoran sin `captchaOrigin`. */
  captchaProviderOrigins?: string;
}

function parseOrigin(url: string | undefined): URL | null {
  if (!url) return null;
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/** `http://host:3000` -> [`http://host:3000`, `ws://host:3000`] (`https` -> `wss`). */
function httpAndWsOrigins(url: URL): string[] {
  const ws = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return [url.origin, `${ws}//${url.host}`];
}

/** Solo orígenes `http(s)://host[:puerto]` válidos: un valor mal escrito no debe abrir la política. */
function parseExtraSources(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(/\s+/)
    .map((value) => parseOrigin(value))
    .filter(
      (url): url is URL =>
        url !== null && (url.protocol === 'http:' || url.protocol === 'https:'),
    )
    .map((url) => url.origin);
}

export function contentSecurityPolicy({
  isDev,
  backendOrigin,
  extraImgSrc,
  gatewayOrigins,
  captchaOrigin,
  captchaProviderOrigins,
}: CspOptions): string {
  const backend = parseOrigin(backendOrigin);
  const backendSources = backend ? httpAndWsOrigins(backend) : [];
  // Iframe del checkout y form POST que lo abre (`target`): mismos destinos.
  const checkoutSources = [
    "'self'",
    ...parseGatewayOrigins(gatewayOrigins).origins,
    ...(backend ? [backend.origin] : []),
    ...(isDev ? ['http://localhost:*'] : []),
  ];
  const captcha = parseCaptchaFrameOrigin(captchaOrigin);
  const providers = captcha
    ? parseCaptchaProviderOrigins(captchaProviderOrigins)
    : [];
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'base-uri': ["'self'"],
    'object-src': ["'none'"],
    // La Web no se embebe en ningun sitio (el checkout fake se embebe EN la Web, no al reves).
    'frame-ancestors': ["'none'"],
    // El form POST del checkout apunta a la pasarela (con `target` al iframe): `form-action` también lo valida.
    'form-action': checkoutSources,
    'img-src': [
      "'self'",
      'data:',
      'blob:',
      'https:',
      ...parseExtraSources(extraImgSrc),
      ...(isDev ? ['http://localhost:*'] : []),
    ],
    'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      'https://maps.googleapis.com',
      ...providers,
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    // Google Maps crea workers desde blob:.
    'worker-src': ["'self'", 'blob:'],
    // BFF (mismo origen), WebSocket de seguimiento (socket.io) al backend y Google Maps.
    'connect-src': [
      "'self'",
      ...backendSources,
      'https://maps.googleapis.com',
      ...(isDev ? ['http://localhost:*', 'ws://localhost:*'] : []),
    ],
    'frame-src': [
      ...checkoutSources,
      ...(captcha ? [captcha] : []),
      ...providers,
    ],
  };
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ');
}

/** Páginas de `/auth/*`: su URL llega con un token, así que no se envía `Referer`. */
export function linkPageHeaders(): HeaderEntry[] {
  return [{ key: 'Referrer-Policy', value: 'no-referrer' }];
}

export function securityHeaders(): HeaderEntry[] {
  return [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(self), payment=(self)',
    },
    {
      key: 'Strict-Transport-Security',
      value: 'max-age=63072000; includeSubDomains',
    },
  ];
}
