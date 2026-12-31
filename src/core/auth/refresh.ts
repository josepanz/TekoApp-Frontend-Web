import { createHash } from 'node:crypto';
import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { isBackendEnvelope } from '@/core/api-client/client';
import { clientDeviceHeaders } from '@/core/api-client/client-ip';
import {
  ClientTokenError,
  clientUnavailableResponse,
  fetchAsClient,
} from '@/core/api-client/client-token';
import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';

// Renovación silenciosa del access token. Punto único para el proxy, la ruta del ticket y
// `proxy.ts` (navegación): ver documentation/architecture.md → "Renovación del access token".
// Nunca se loguea ningún token.

const EXPIRY_MARGIN_MS = 30_000;

// El backend rota el refresh en cada uso: fuera de su ventana de gracia (30 s), reusar uno ya rotado
// revoca la sesión. El memo tiene que durar bastante menos que esa ventana.
const REFRESH_MEMO_MS = 10_000;

// En `globalThis`: Next empaqueta `proxy.ts` y los route handlers por separado, pero corren en el
// mismo proceso Node y tienen que compartir los refresh en curso. No se comparte entre instancias.
const REGISTRY_KEY = Symbol.for('teko.auth.refresh-registry');
const registry = ((
  globalThis as { [REGISTRY_KEY]?: Map<string, Promise<RefreshResult>> }
)[REGISTRY_KEY] ??= new Map<string, Promise<RefreshResult>>());

/** Solo para tests: olvida los refresh en curso y memorizados. */
export function clearRefreshRegistry(): void {
  registry.clear();
}

const CLEAR_SESSION_COOKIES = ['accessToken', 'refreshToken'].map(
  (name) => `${name}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict`,
);

export type RefreshResult =
  | { kind: 'ok'; accessToken: string; setCookies: string[] }
  | { kind: 'expired'; setCookies: string[] }
  /** `clientAuth`: el BFF no pudo identificarse ante el backend (503, no 502). */
  | { kind: 'unavailable'; setCookies: string[]; clientAuth?: boolean };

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

/**
 * Renueva la sesión con un solo vuelo por refresh token: las llamadas concurrentes (y las que
 * lleguen en los segundos siguientes con la cookie anterior) comparten el mismo resultado, incluidas
 * las cookies rotadas.
 */
export function refreshSession(
  refreshToken: string,
  incoming: Headers,
): Promise<RefreshResult> {
  const key = createHash('sha256').update(refreshToken).digest('base64url');
  const current = registry.get(key);
  if (current) return current;

  const pending = requestRefresh(refreshToken, incoming);
  registry.set(key, pending);
  void pending.then((result) => {
    // Un fallo sin cookies no rotó nada: la siguiente llamada vuelve a intentar.
    if (result.kind === 'unavailable' && result.setCookies.length === 0) {
      registry.delete(key);
    } else {
      setTimeout(() => registry.delete(key), REFRESH_MEMO_MS).unref?.();
    }
  });
  return pending;
}

async function requestRefresh(
  refreshToken: string,
  incoming: Headers,
): Promise<RefreshResult> {
  // Si el backend respondió bien pero el cuerpo no llega, sus cookies ya rotaron: no se pierden.
  let rotated: string[] = [];
  try {
    const response = await fetchAsClient(
      `${env.BACKEND_API_URL}/${resolveBackendPath('auth/refresh-token')}`,
      {
        method: 'POST',
        headers: {
          Cookie: `refreshToken=${encodeURIComponent(refreshToken)}`,
          ...clientDeviceHeaders(incoming),
        },
        cache: 'no-store',
      },
    );
    if (response.status === 401) {
      logger.info('El refresh ya no es válido: se cierra la sesión');
      return { kind: 'expired', setCookies: CLEAR_SESSION_COOKIES };
    }
    if (response.ok) {
      rotated = response.headers.getSetCookie();
      const body: unknown = await response.json();
      const data = (isBackendEnvelope(body) ? body.data : body) as {
        accessToken?: unknown;
      };
      if (typeof data.accessToken === 'string' && data.accessToken) {
        // Las cookies del backend se reenvían tal cual (mismos atributos que en el login).
        return {
          kind: 'ok',
          accessToken: data.accessToken,
          setCookies: rotated,
        };
      }
    }
    logger.warn('No se pudo renovar el access token', {
      status: response.status,
    });
  } catch (error) {
    if (error instanceof ClientTokenError) {
      return { kind: 'unavailable', setCookies: rotated, clientAuth: true };
    }
    logger.error('Fallo de conexión con el backend al renovar la sesión', {
      err: error,
    });
  }
  return { kind: 'unavailable', setCookies: rotated };
}

// Bajo `auth/` un 401 puede ser del propio dato enviado (credenciales, link, contraseña): no se
// renueva ni se reintenta. La excepción son los endpoints de la sesión propia, que solo dan 401 por
// el access.
function isRenewable(path: string): boolean {
  return (
    !path.startsWith('auth/') ||
    path === 'auth/scope' ||
    path === 'auth/me' ||
    path.startsWith('auth/me/') ||
    path === 'auth/sessions' ||
    path.startsWith('auth/sessions/') ||
    path === 'auth/mfa' ||
    path.startsWith('auth/mfa/')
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
 * La llamada autenticada falló sin respuesta (red, timeout). Lleva las cookies de la renovación,
 * que hay que entregar al navegador igual: el refresh anterior ya no sirve.
 */
export class SessionSendError extends Error {
  constructor(
    cause: unknown,
    readonly setCookies: string[],
  ) {
    super('La llamada autenticada al backend falló', { cause });
    this.name = 'SessionSendError';
  }
}

/**
 * Ejecuta una llamada autenticada con el access de la cookie. Si falta, está por vencer o el
 * backend responde 401, renueva con el refresh (una sola vez) y reintenta (una sola vez).
 * `setCookies` debe agregarse a la respuesta al navegador. Los fallos de red de `send` se propagan
 * como `SessionSendError`, que también trae `setCookies`.
 */
export async function fetchWithSession(
  { path, accessToken, refreshToken: cookie, headers }: Session,
  send: (accessToken: string | undefined) => Promise<Response>,
): Promise<{ response: Response; setCookies: string[] }> {
  const refreshToken = isRenewable(path) ? cookie : undefined;
  let token = accessToken;
  let setCookies: string[] = [];
  let attempted = false;
  let clientAuthFailed = false;

  const refresh = async (value: string): Promise<RefreshResult['kind']> => {
    attempted = true;
    const result = await refreshSession(value, headers);
    setCookies = result.setCookies;
    clientAuthFailed =
      result.kind === 'unavailable' && Boolean(result.clientAuth);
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
        response: clientAuthFailed
          ? clientUnavailableResponse()
          : Response.json({ message: 'backend_unreachable' }, { status: 502 }),
        setCookies,
      };
    }
  }

  const call = async (): Promise<Response> => {
    try {
      return await send(token);
    } catch (error) {
      throw new SessionSendError(error, setCookies);
    }
  };

  let response = await call();
  if (response.status === 401 && refreshToken && !attempted) {
    if ((await refresh(refreshToken)) === 'ok') response = await call();
  }
  return { response, setCookies };
}
