import 'server-only';
import type { NextRequest } from 'next/server';
import { fetchWithSession, SessionSendError } from '@/core/auth/refresh';
import { CAPTCHA_HEADER, captchaHeaders } from '@/core/captcha/header';
import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';
import {
  resolveRequestId,
  deriveSessionId,
  REQUEST_ID_HEADER,
} from '@/core/logging/request-context';
import { resolveBackendPath, requiresClientToken } from './backend-paths';
import { clientIpHeaders } from './client-ip';
import {
  ClientTokenError,
  clientUnavailableResponse,
  fetchAsClient,
  userClientHeaders,
} from './client-token';

/**
 * Proxy reverso genérico y autenticado hacia TekoApp-Backend. Ver
 * documentation/architecture.md → "El proxy BFF genérico" para el razonamiento completo.
 *
 * Puentea, invisible para el browser:
 * - Bearer vs Cookie: el backend protege rutas leyendo `Authorization: Bearer`, pero él mismo
 *   setea el access token como cookie httpOnly — acá se copia el valor de la cookie al header.
 * - Token de cliente (guardian): va en `Authorization` en las rutas previas a la sesión; en las
 *   demás solo acompaña a la IP del navegador en `X-Teko-Client-Token` (`client-token.ts`).
 * - Cookies del browser se reenvían en el header `Cookie`, salvo `refreshToken`: solo la leen
 *   `auth/refresh-token` y `auth/logout` (`forwardableCookies`).
 * - Los `Set-Cookie` de la respuesta del backend se reenvían tal cual al browser.
 * - Access ausente, por vencer o rechazado: se renueva con el refresh y se reintenta una vez
 *   (`core/auth/refresh.ts`). Para poder reintentar, el body se guarda en memoria si hay refresh.
 */
/** Rutas del backend que leen la cookie `refreshToken`. */
const REFRESH_COOKIE_PATHS = new Set(['auth/refresh-token', 'auth/logout']);

/**
 * Cookie a reenviar al backend: sin `refreshToken` salvo en las rutas que la leen. El resto de las
 * rutas solo necesita el access, que además viaja en `Authorization`.
 */
export function forwardableCookies(
  cookieHeader: string | null,
  path: string,
): string | null {
  if (!cookieHeader || REFRESH_COOKIE_PATHS.has(path)) return cookieHeader;
  const kept = cookieHeader
    .split(';')
    .map((pair) => pair.trim())
    .filter((pair) => pair && !pair.startsWith('refreshToken='));
  return kept.length > 0 ? kept.join('; ') : null;
}

export async function proxyToBackend(
  request: NextRequest,
  path: string,
): Promise<Response> {
  const start = Date.now();
  const requestId = resolveRequestId(request.headers);
  const sessionId = deriveSessionId(request.cookies.get('accessToken')?.value);
  const backendPath = resolveBackendPath(path);
  const targetUrl = `${env.BACKEND_API_URL}/${backendPath}${request.nextUrl.search}`;

  const preSession = requiresClientToken(path);
  const headers = new Headers(
    preSession
      ? clientIpHeaders(request.headers)
      : await userClientHeaders(request.headers),
  );
  const contentType = request.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);
  const accept = request.headers.get('accept');
  if (accept) headers.set('accept', accept);

  // Pedidos de correo y cambio de contraseña vencida: el backend verifica el token.
  for (const [name, value] of Object.entries(
    captchaHeaders(request.headers.get(CAPTCHA_HEADER)),
  )) {
    headers.set(name, value);
  }
  const cookieHeader = forwardableCookies(request.headers.get('cookie'), path);
  if (cookieHeader) headers.set('cookie', cookieHeader);

  // Las rutas previas a la sesión no usan el access del usuario: no hay nada que renovar.
  const accessToken = request.cookies.get('accessToken')?.value;
  const refreshToken = preSession
    ? undefined
    : request.cookies.get('refreshToken')?.value;

  const isBodylessMethod =
    request.method === 'GET' || request.method === 'HEAD';
  let body: BodyInit | null | undefined;
  if (!isBodylessMethod) {
    // En memoria cuando puede haber reintento (sesión renovada o token de cliente rechazado).
    body =
      preSession || refreshToken ? await request.arrayBuffer() : request.body;
  }

  const send = (token: string | undefined): Promise<Response> => {
    const sent = new Headers(headers);
    if (token && !preSession) {
      sent.set('authorization', `Bearer ${token}`);
      // Tras renovar, la cookie reenviada no debe seguir llevando el access anterior.
      if (cookieHeader && token !== accessToken) {
        sent.set(
          'cookie',
          cookieHeader.replace(
            /(^|;\s*)accessToken=[^;]*/,
            `$1accessToken=${token}`,
          ),
        );
      }
    }
    return (preSession ? fetchAsClient : fetch)(targetUrl, {
      method: request.method,
      headers: sent,
      body,
      // @ts-expect-error -- 'duplex' es requerido por fetch cuando el body es un stream, todavía no está en el tipo de RequestInit de TS
      duplex: isBodylessMethod ? undefined : 'half',
      redirect: 'manual',
    });
  };

  let backendResponse: Response;
  let setCookies: string[];
  try {
    ({ response: backendResponse, setCookies } = await fetchWithSession(
      { path, accessToken, refreshToken, headers: request.headers },
      send,
    ));
  } catch (error) {
    const cause = error instanceof SessionSendError ? error.cause : error;
    // No relanzar: Next lo convertiría en un 500 opaco sin cuerpo, indistinguible para el caller
    // de un backend que respondió mal. Acá el backend directamente no respondió (caído, DNS,
    // timeout) — se lo comunica como un 502 estructurado y parseable por `apiFetch`. El detalle
    // real del error se mantiene en el log para el operador; el body que ve el cliente es genérico
    // a propósito.
    logger.error('Fallo de conexión con el backend en el proxy', {
      requestId,
      sessionId,
      method: request.method,
      path: backendPath,
      durationMs: Date.now() - start,
      err: cause,
    });
    const failure =
      cause instanceof ClientTokenError
        ? clientUnavailableResponse()
        : Response.json({ message: 'backend_unreachable' }, { status: 502 });
    failure.headers.set(REQUEST_ID_HEADER, requestId);
    // La sesión pudo haberse rotado antes del fallo: sus cookies tienen que llegar al navegador.
    if (error instanceof SessionSendError) {
      for (const setCookie of error.setCookies) {
        failure.headers.append('set-cookie', setCookie);
      }
    }
    return failure;
  }

  const responseHeaders = new Headers(backendResponse.headers);
  responseHeaders.delete('content-encoding');
  responseHeaders.delete('content-length');

  responseHeaders.delete('set-cookie');
  const response = new Response(backendResponse.body, {
    status: backendResponse.status,
    statusText: backendResponse.statusText,
    headers: responseHeaders,
  });

  // Primero las de la renovación; las del endpoint llamado tienen la última palabra.
  for (const setCookie of [
    ...setCookies,
    ...backendResponse.headers.getSetCookie(),
  ]) {
    response.headers.append('set-cookie', setCookie);
  }

  response.headers.set(REQUEST_ID_HEADER, requestId);

  logger.info('Proxy al backend', {
    requestId,
    sessionId,
    method: request.method,
    path: backendPath,
    status: backendResponse.status,
    durationMs: Date.now() - start,
  });

  return response;
}
