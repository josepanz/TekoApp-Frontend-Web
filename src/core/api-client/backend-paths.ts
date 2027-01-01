/**
 * Rutas del backend previas a la sesión: el BFF se identifica con su token de cliente en
 * `Authorization` (no con el JWT del usuario) — ver architecture.md.
 */
const PRE_SESSION_PATHS = new Set([
  'auth/captcha-config',
  'auth/login',
  'auth/login/mfa',
  'auth/create-password',
  'auth/change-expired-password',
  'auth/forgot-password',
  'auth/nonce',
  'auth/public-key',
  'auth/refresh-token',
  'auth/logout',
  'auth/email/verify',
  'auth/email/send-verification',
  'auth/email/send-create-password',
  'auth/email/send-password-reset',
  'onboarding',
]);

/**
 * Construye la URL real del backend para un path relativo pedido por el frontend (ej. "users" o
 * "auth/scope"). TekoApp-Backend ahora versiona TODAS sus rutas: `main.ts` setea
 * `defaultVersion: '1'` en `app.enableVersioning()`, así que todo controller (tenga o no
 * `@Version('1')` propio) vive bajo `/api/v1/*` — ver documentation/architecture.md. Antes solo 6
 * de 42 controllers estaban versionados y esta función prefijaba por dominio; ya no hace falta
 * esa lista.
 */
export function resolveBackendPath(path: string): string {
  if (!path.split('/').every(isSafePathSegment)) {
    throw new Error('Ruta de backend inválida');
  }
  return `v1/${path}`;
}

// Separadores, `?`, `#`, caracteres de control (el parser de URLs los descarta) y puntos o barras
// que sigan codificados después de una vuelta de decodificación.
const FORBIDDEN_IN_SEGMENT = /[/\\?#\u0000-\u001f]|%(?:2e|2f|5c)/i;

/** Un segmento de ruta no puede cambiar el destino de la llamada, ni crudo ni decodificado. */
export function isSafePathSegment(segment: string): boolean {
  let decoded: string;
  try {
    decoded = decodeURIComponent(segment);
  } catch {
    return false;
  }
  return [segment, decoded].every(
    (value) =>
      value !== '' &&
      value !== '.' &&
      value !== '..' &&
      !FORBIDDEN_IN_SEGMENT.test(value),
  );
}

export function requiresClientToken(path: string): boolean {
  return PRE_SESSION_PATHS.has(path);
}
