import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { isBackendEnvelope } from '@/core/api-client/client';
import { clientIpHeaders } from '@/core/api-client/client-ip';
import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';

// Renovación silenciosa del access token. Punto único para el proxy, la ruta del ticket y
// `proxy.ts` (navegación): ver documentation/architecture.md → "Renovación del access token".
// Nunca se loguea ningún token.

const EXPIRY_MARGIN_MS = 30_000;

const CLEAR_SESSION_COOKIES = ['accessToken', 'refreshToken'].map(
  (name) => `${name}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict`,
);

export type RefreshResult =
  | { kind: 'ok'; accessToken: string; setCookies: string[] }
  | { kind: 'expired'; setCookies: string[] }
  | { kind: 'unavailable' };

/** Lee solo el `exp` para decidir cuándo renovar; la validez la decide el backend. */
export function isExpiring(token: string): boolean {
  try {
    const { exp } = JSON.parse(
      Buffer.from(token.split('.')[1] ?? '', 'base64url').toString('utf8'),
    ) as { exp?: unknown };
    return (
      typeof exp === 'number' && exp * 1000 - Date.now() < EXPIRY_MARGIN_MS
    );
  } catch {
    return false;
  }
}

export async function refreshSession(
  refreshToken: string,
  incoming: Headers,
): Promise<RefreshResult> {
  const basic = Buffer.from(
    `${env.BACKEND_CLIENT_ID}:${env.BACKEND_CLIENT_SECRET}`,
  ).toString('base64');

  try {
    const response = await fetch(
      `${env.BACKEND_API_URL}/${resolveBackendPath('auth/refresh-token')}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basic}`,
          Cookie: `refreshToken=${encodeURIComponent(refreshToken)}`,
          ...clientIpHeaders(incoming),
        },
        cache: 'no-store',
      },
    );
    if (response.status === 401) {
      logger.info('El refresh ya no es válido: se cierra la sesión');
      return { kind: 'expired', setCookies: CLEAR_SESSION_COOKIES };
    }
    if (response.ok) {
      const body: unknown = await response.json();
      const data = (isBackendEnvelope(body) ? body.data : body) as {
        accessToken?: unknown;
      };
      if (typeof data.accessToken === 'string' && data.accessToken) {
        // Las cookies del backend se reenvían tal cual (mismos atributos que en el login).
        return {
          kind: 'ok',
          accessToken: data.accessToken,
          setCookies: response.headers.getSetCookie(),
        };
      }
    }
    logger.warn('No se pudo renovar el access token', {
      status: response.status,
    });
  } catch (error) {
    logger.error('Fallo de conexión con el backend al renovar la sesión', {
      err: error,
    });
  }
  return { kind: 'unavailable' };
}

// Bajo `auth/` un 401 puede ser del propio dato enviado (credenciales, link, contraseña): no se
// renueva ni se reintenta. La excepción son los endpoints de la sesión propia, que solo dan 401 por
// el access.
function isRenewable(path: string): boolean {
  return (
    !path.startsWith('auth/') ||
    path === 'auth/scope' ||
    path === 'auth/me' ||
    path.startsWith('auth/me/')
  );
}

interface Session {
  /** Path del backend sin versión (ej. `users`, `auth/scope`). */
  path: string;
  accessToken?: string;
  refreshToken?: string;
  /** Headers de la request entrante (IP del navegador). */
  headers: Headers;
}

/**
 * Ejecuta una llamada autenticada con el access de la cookie. Si falta, está por vencer o el
 * backend responde 401, renueva con el refresh (una sola vez) y reintenta (una sola vez).
 * `setCookies` debe agregarse a la respuesta al navegador. Los fallos de red de `send` se propagan.
 */
export async function fetchWithSession(
  { path, accessToken, refreshToken: cookie, headers }: Session,
  send: (accessToken: string | undefined) => Promise<Response>,
): Promise<{ response: Response; setCookies: string[] }> {
  const refreshToken = isRenewable(path) ? cookie : undefined;
  let token = accessToken;
  let setCookies: string[] = [];
  let attempted = false;

  const refresh = async (value: string): Promise<RefreshResult['kind']> => {
    attempted = true;
    const result = await refreshSession(value, headers);
    if (result.kind !== 'unavailable') setCookies = result.setCookies;
    if (result.kind === 'ok') token = result.accessToken;
    return result.kind;
  };

  if (refreshToken && (!token || isExpiring(token))) {
    const kind = await refresh(refreshToken);
    if (kind === 'expired') {
      return {
        response: Response.json({ message: 'No autenticado' }, { status: 401 }),
        setCookies,
      };
    }
    if (kind === 'unavailable' && !token) {
      return {
        response: Response.json(
          { message: 'backend_unreachable' },
          { status: 502 },
        ),
        setCookies,
      };
    }
  }

  let response = await send(token);
  if (response.status === 401 && refreshToken && !attempted) {
    if ((await refresh(refreshToken)) === 'ok') response = await send(token);
  }
  return { response, setCookies };
}
