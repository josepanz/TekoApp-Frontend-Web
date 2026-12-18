// Headers de seguridad de la Web (aplicados desde next.config.ts a todas las rutas).
//
// ENFORCED: nosniff, Referrer-Policy, Permissions-Policy, HSTS y X-Frame-Options (la Web nunca se embebe).
// REPORT-ONLY: la CSP. Next inyecta scripts/estilos inline sin nonce y el iframe del checkout (pasarela) y
// el WebSocket de seguimiento viven en origenes que se conocen en runtime, asi que una CSP estricta
// enforced romperia pantallas sin que lo detecten los tests unitarios. En Report-Only se observan las
// violaciones sin bloquear; endurecerla (nonce, origenes exactos) queda como decision pendiente.
export interface HeaderEntry {
  key: string;
  value: string;
}

export function contentSecurityPolicy(isDev: boolean): string {
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'base-uri': ["'self'"],
    'object-src': ["'none'"],
    // La Web no se embebe en ningun sitio (el checkout fake se embebe EN la Web, no al reves).
    'frame-ancestors': ["'none'"],
    'form-action': ["'self'"],
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'font-src': ["'self'", 'data:'],
    'style-src': ["'self'", "'unsafe-inline'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      'https://maps.googleapis.com',
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    // WebSocket de seguimiento (socket.io) al backend + Google Maps.
    'connect-src': [
      "'self'",
      'ws:',
      'wss:',
      'https://maps.googleapis.com',
      ...(isDev ? ['http://localhost:*'] : []),
    ],
    // Iframe de checkout de la pasarela (origen definido por el backend en la sesion de pago).
    'frame-src': ["'self'", 'https:', ...(isDev ? ['http://localhost:*'] : [])],
  };
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ');
}

export function securityHeaders(isDev: boolean): HeaderEntry[] {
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
    {
      key: 'Content-Security-Policy-Report-Only',
      value: contentSecurityPolicy(isDev),
    },
  ];
}
