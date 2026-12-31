import 'server-only';
import { extractErrorInfo } from '@/core/api-client/client';
import { clientIpHeaders } from '@/core/api-client/client-ip';
import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';

/**
 * Token `client_credentials` de guardian con el que el BFF se identifica ante el backend. Vive solo
 * en el servidor: nunca llega al navegador y nunca se loguea (tampoco el secreto).
 */

const AUDIENCE = 'urn:tekoapp:api';
const SCOPE = 'tekoapp:auth.public tekoapp:ip.forward';
/** Cuánto antes del vencimiento se pide uno nuevo. */
const EXPIRY_MARGIN_MS = 30_000;
/** Vida asumida si la respuesta no trae `expires_in` (el TTL mínimo del emisor). */
const FALLBACK_TTL_S = 300;
const TIMEOUT_MS = 5_000;
/** Tras un fallo, las rutas de usuario no vuelven a esperar al emisor durante este lapso. */
const OPTIONAL_RETRY_MS = 10_000;

export const CLIENT_TOKEN_HEADER = 'X-Teko-Client-Token';

/** El BFF no pudo identificarse: el emisor no respondió o el backend rechazó el token. */
export class ClientTokenError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ClientTokenError';
  }
}

export const CLIENT_UNAVAILABLE_MESSAGE =
  'Servicio de autenticación no disponible. Intentá de nuevo.';

/** Respuesta al navegador cuando el BFF no puede identificarse ante el backend. */
export function clientUnavailableResponse(): Response {
  return Response.json(
    { message: CLIENT_UNAVAILABLE_MESSAGE },
    { status: 503 },
  );
}

interface State {
  cached?: { token: string; expiresAt: number };
  pending?: Promise<string>;
  failedAt?: number;
}

// En `globalThis`: Next empaqueta `proxy.ts` y los route handlers por separado dentro del mismo
// proceso Node y tienen que compartir el token.
const STATE_KEY = Symbol.for('teko.auth.client-token');
const state = ((globalThis as { [STATE_KEY]?: State })[STATE_KEY] ??= {});

/** Solo para tests. */
export function resetClientTokenCache(): void {
  state.cached = undefined;
  state.pending = undefined;
  state.failedAt = undefined;
}

/** Solo para tests: deja un token vigente sin llamar al emisor. */
export function primeClientTokenCache(token: string): void {
  resetClientTokenCache();
  state.cached = { token, expiresAt: Number.MAX_SAFE_INTEGER };
}

async function requestToken(): Promise<string> {
  const basic = Buffer.from(
    `${env.GUARDIAN_CLIENT_ID}:${env.GUARDIAN_CLIENT_SECRET}`,
  ).toString('base64');
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(
      `${env.GUARDIAN_ISSUER.replace(/\/+$/, '')}/oauth2/token`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basic}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          scope: SCOPE,
          audience: AUDIENCE,
        }).toString(),
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    body = response.ok ? await response.json() : null;
  } catch (error) {
    throw new ClientTokenError('No se pudo contactar al emisor de tokens', {
      cause: error,
    });
  }
  if (!response.ok) {
    throw new ClientTokenError(
      `El emisor de tokens respondió ${response.status}`,
    );
  }

  const { access_token: token, expires_in: expiresIn } = (body ?? {}) as {
    access_token?: unknown;
    expires_in?: unknown;
  };
  if (typeof token !== 'string' || !token) {
    throw new ClientTokenError('El emisor de tokens no devolvió un token');
  }
  const ttl =
    typeof expiresIn === 'number' && expiresIn > 0 ? expiresIn : FALLBACK_TTL_S;
  state.cached = {
    token,
    expiresAt: Date.now() + ttl * 1000 - EXPIRY_MARGIN_MS,
  };
  return token;
}

/** Token vigente, desde la caché; los pedidos concurrentes comparten una sola llamada al emisor. */
export function getClientToken(): Promise<string> {
  if (state.cached && Date.now() < state.cached.expiresAt) {
    return Promise.resolve(state.cached.token);
  }
  state.pending ??= requestToken()
    .then((token) => {
      state.failedAt = undefined;
      return token;
    })
    .catch((error: unknown) => {
      state.failedAt = Date.now();
      logger.error('No se pudo obtener el token de cliente', { err: error });
      throw error;
    })
    .finally(() => {
      state.pending = undefined;
    });
  return state.pending;
}

// Mensajes con los que `ClientAuthGuard` del backend rechaza a la APLICACIÓN (es/en). Sirven para no
// confundirlos con un 401 del usuario (credenciales, refresh vencido), que no se reintenta.
const TOKEN_REJECTED = new Set([
  'Token de cliente inválido o expirado.',
  'Invalid or expired client token.',
  'Falta la identificación de la aplicación cliente.',
  'Client application identification is required.',
]);
const SCOPE_REJECTED = new Set([
  'La aplicación cliente no tiene permiso para esta operación.',
  'The client application is not allowed to perform this operation.',
]);

async function rejectionOf(
  response: Response,
): Promise<'token' | 'scope' | null> {
  if (response.status !== 401 && response.status !== 403) return null;
  const body: unknown = await response
    .clone()
    .json()
    .catch(() => null);
  const { message } = extractErrorInfo(body, '');
  if (response.status === 401) {
    return TOKEN_REJECTED.has(message) ? 'token' : null;
  }
  return SCOPE_REJECTED.has(message) ? 'scope' : null;
}

/**
 * `fetch` a una ruta previa a la sesión: agrega `Authorization: Bearer <token de cliente>`. Si el
 * backend rechaza el token, lo descarta y reintenta una sola vez (el body tiene que poder
 * reenviarse). Lanza `ClientTokenError` si no hay forma de identificarse.
 */
export async function fetchAsClient(
  url: string,
  init: RequestInit & { headers?: HeadersInit },
): Promise<Response> {
  const send = (token: string) => {
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);
    return fetch(url, { ...init, headers });
  };

  let token = await getClientToken();
  let response = await send(token);
  let rejection = await rejectionOf(response);
  if (rejection === 'token') {
    // Otro pedido pudo haberlo renovado ya: solo se descarta si sigue siendo el rechazado.
    if (state.cached?.token === token) state.cached = undefined;
    token = await getClientToken();
    response = await send(token);
    rejection = await rejectionOf(response);
  }
  if (rejection) {
    logger.error('El backend rechazó al cliente del BFF', {
      status: response.status,
      rejection,
    });
    throw new ClientTokenError(`El backend rechazó al cliente (${rejection})`);
  }
  return response;
}

/**
 * Headers para las rutas con sesión de usuario: la IP del navegador y el token de cliente que la
 * autoriza (`Authorization` lleva el JWT del usuario). Sin token no se informa la IP y la llamada
 * sigue: el emisor caído no afecta a las sesiones abiertas.
 */
export async function userClientHeaders(
  incoming: Headers,
): Promise<Record<string, string>> {
  const ip = clientIpHeaders(incoming);
  if (!ip['X-Teko-Client-Ip']) return {};
  if (state.failedAt && Date.now() - state.failedAt < OPTIONAL_RETRY_MS) {
    return {};
  }
  try {
    return { ...ip, [CLIENT_TOKEN_HEADER]: await getClientToken() };
  } catch {
    return {};
  }
}
