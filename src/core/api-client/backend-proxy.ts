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
import { resolveBackendPath, requiresBasicAuth } from './backend-paths';
import { clientIpHeaders } from './client-ip';

/**
 * Proxy reverso genérico y autenticado hacia TekoApp-Backend. Ver
 * documentation/architecture.md → "El proxy BFF genérico" para el razonamiento completo.
 *
 * Puentea, invisible para el browser:
 * - Bearer vs Cookie: el backend protege rutas leyendo `Authorization: Bearer`, pero él mismo
 *   setea el access token como cookie httpOnly — acá se copia el valor de la cookie al header.
 * - Basic Auth de cliente: inyectado solo en los paths que lo requieren (BASIC_AUTH_PATHS).
 * - Cookies del browser (incluida `refreshToken`) se reenvían tal cual en el header `Cookie`.
 * - Los `Set-Cookie` de la respuesta del backend se reenvían tal cual al browser.
 * - Access ausente, por vencer o rechazado: se renueva con el refresh y se reintenta una vez
 *   (`core/auth/refresh.ts`). Para poder reintentar, el body se guarda en memoria si hay refresh.
 */
export async function proxyToBackend(
  request: NextRequest,
  path: string,
): Promise<Response> {
  const start = Date.now();
  const requestId = resolveRequestId(request.headers);
  const sessionId = deriveSessionId(request.cookies.get('accessToken')?.value);
  const backendPath = resolveBackendPath(path);
  const targetUrl = `${env.BACKEND_API_URL}/${backendPath}${request.nextUrl.search}`;

  const headers = new Headers(clientIpHeaders(request.headers));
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
  const cookieHeader = request.headers.get('cookie');
  if (cookieHeader) headers.set('cookie', cookieHeader);

  const basicOnly = requiresBasicAuth(path);
  if (basicOnly) {
    const basic = Buffer.from(
      `${env.BACKEND_CLIENT_ID}:${env.BACKEND_CLIENT_SECRET}`,
    ).toString('base64');
    headers.set('authorization', `Basic ${basic}`);
  }

  // Las rutas con Basic Auth no usan el access del usuario: no hay nada que renovar.
  const accessToken = request.cookies.get('accessToken')?.value;
  const refreshToken = basicOnly
    ? undefined
    : request.cookies.get('refreshToken')?.value;

  const isBodylessMethod =
    request.method === 'GET' || request.method === 'HEAD';
  let body: BodyInit | null | undefined;
  if (!isBodylessMethod) {
    body = refreshToken ? await request.arrayBuffer() : request.body;
  }

  const send = (token: string | undefined): Promise<Response> => {
    const sent = new Headers(headers);
    if (token && !basicOnly) {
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
    return fetch(targetUrl, {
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
      err: error instanceof SessionSendError ? error.cause : error,
    });
    const failure = Response.json(
      { message: 'backend_unreachable' },
      { status: 502, headers: { [REQUEST_ID_HEADER]: requestId } },
    );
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
