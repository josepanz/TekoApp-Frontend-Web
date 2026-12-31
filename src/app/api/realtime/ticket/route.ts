import { NextResponse, type NextRequest } from 'next/server';
import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { isBackendEnvelope } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';
import { userClientHeaders } from '@/core/api-client/client-token';
import { fetchWithSession, SessionSendError } from '@/core/auth/refresh';
import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';
import {
  resolveRequestId,
  deriveSessionId,
  REQUEST_ID_HEADER,
} from '@/core/logging/request-context';

// Pide al backend un ticket de un solo uso para el handshake del socket `/locations`. El access
// token no sale del servidor: el browser solo recibe el ticket y el origen del socket.
// Ver documentation/architecture.md → "Realtime — el ticket de socket".

// Estados del backend que el cliente necesita distinguir; el resto se reporta como 502.
const PROPAGATED_ERRORS: Record<number, string> = {
  401: 'No autenticado',
  429: 'Demasiadas solicitudes',
  503: 'Servicio de autenticación no disponible. Intentá de nuevo.',
};

type RealtimeTicketResponse =
  components['schemas']['CreateRealtimeTicketResponseDTO'];

// El cuerpo se valida igual en runtime: un ticket vacío o ausente es un fallo del backend.
async function readTicket(response: Response): Promise<string | null> {
  const body: unknown = await response.json().catch(() => null);
  const data: unknown = isBackendEnvelope(body) ? body.data : body;
  if (!data || typeof data !== 'object') return null;
  const { ticket } = data as Partial<RealtimeTicketResponse>;
  return typeof ticket === 'string' && ticket ? ticket : null;
}

export async function GET(request: NextRequest): Promise<Response> {
  const requestId = resolveRequestId(request.headers);
  let setCookies: string[] = [];
  const respond = (
    body: object,
    status: number,
    headers: Record<string, string> = {},
  ) => {
    const reply = NextResponse.json(body, {
      status,
      headers: {
        ...headers,
        'Cache-Control': 'no-store',
        [REQUEST_ID_HEADER]: requestId,
      },
    });
    for (const cookie of setCookies) {
      reply.headers.append('set-cookie', cookie);
    }
    return reply;
  };

  const accessToken = request.cookies.get('accessToken')?.value;
  const refreshToken = request.cookies.get('refreshToken')?.value;
  if (!accessToken && !refreshToken) {
    logger.warn('Ticket de realtime solicitado sin sesión', { requestId });
    return respond({ message: PROPAGATED_ERRORS[401] }, 401);
  }

  // Nunca se loguea el token ni el ticket: solo el sessionId derivado (hash).
  const sessionId = deriveSessionId(accessToken);

  let response: Response;
  try {
    // Renueva antes si el access está por vencer: el socket hereda su vencimiento.
    ({ response, setCookies } = await fetchWithSession(
      {
        path: 'realtime/ticket',
        accessToken,
        refreshToken,
        headers: request.headers,
      },
      async (token) =>
        fetch(
          `${env.BACKEND_API_URL}/${resolveBackendPath('realtime/ticket')}`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              ...(await userClientHeaders(request.headers)),
            },
            cache: 'no-store',
          },
        ),
    ));
  } catch (error) {
    if (error instanceof SessionSendError) setCookies = error.setCookies;
    logger.error('Fallo de conexión con el backend al pedir el ticket', {
      requestId,
      sessionId,
      err: error instanceof SessionSendError ? error.cause : error,
    });
    return respond({ message: 'backend_unreachable' }, 502);
  }

  const ticket = response.ok ? await readTicket(response) : null;
  if (!ticket) {
    logger.warn('No se pudo emitir el ticket de realtime', {
      requestId,
      sessionId,
      status: response.status,
    });
    const message = PROPAGATED_ERRORS[response.status];
    if (!message) return respond({ message: 'ticket_unavailable' }, 502);
    const retryAfter = response.headers.get('retry-after');
    return respond(
      { message },
      response.status,
      retryAfter ? { 'Retry-After': retryAfter } : {},
    );
  }

  logger.info('Ticket de realtime emitido', { requestId, sessionId });
  // La url es el origen del backend para el namespace `/locations` (no es un secreto).
  return respond({ ticket, url: env.BACKEND_SOCKET_URL }, 200);
}
