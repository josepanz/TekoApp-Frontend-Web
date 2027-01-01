import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { extractErrorInfo } from '@/core/api-client/client';
import { clientDeviceHeaders } from '@/core/api-client/client-ip';
import {
  ClientTokenError,
  clientUnavailableResponse,
  fetchAsClient,
} from '@/core/api-client/client-token';
import {
  clearMfaChallengeCookie,
  MFA_CHALLENGE_COOKIE,
} from '@/core/auth/mfa-challenge';
import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';
import {
  resolveRequestId,
  REQUEST_ID_HEADER,
} from '@/core/logging/request-context';

// Segundo paso del login con MFA. El `mfaToken` sale de la cookie httpOnly que dejó el primer paso
// (ver `core/auth/mfa-challenge.ts`), nunca del cuerpo. Ni el token ni los códigos se loguean.
const schema = z
  .object({
    code: z.string().min(1).max(10).optional(),
    recoveryCode: z.string().min(1).max(32).optional(),
    rememberMe: z.boolean().optional(),
  })
  .refine(
    (data) => (data.code === undefined) !== (data.recoveryCode === undefined),
  );

const CHALLENGE_EXPIRED = 'MFA_CHALLENGE_EXPIRED';

export async function POST(request: NextRequest): Promise<Response> {
  const requestId = resolveRequestId(request.headers);
  const respond = (response: Response): Response => {
    response.headers.set(REQUEST_ID_HEADER, requestId);
    return response;
  };

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return respond(
      NextResponse.json({ message: 'Datos inválidos' }, { status: 400 }),
    );
  }

  const mfaToken = request.cookies.get(MFA_CHALLENGE_COOKIE)?.value;
  if (!mfaToken) {
    // Misma forma que el backend: la pantalla vuelve al paso de la contraseña.
    return respond(
      NextResponse.json(
        {
          success: false,
          error: {
            code: 401,
            message: 'El paso venció',
            errorCode: CHALLENGE_EXPIRED,
          },
        },
        { status: 401 },
      ),
    );
  }

  let backendResponse: Response;
  try {
    backendResponse = await fetchAsClient(
      `${env.BACKEND_API_URL}/${resolveBackendPath('auth/login/mfa')}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...clientDeviceHeaders(request.headers),
        },
        body: JSON.stringify({ mfaToken, ...parsed.data }),
      },
    );
  } catch (error) {
    logger.error('Fallo de conexión con el backend en el segundo paso', {
      requestId,
      err: error,
    });
    if (error instanceof ClientTokenError) {
      return respond(clientUnavailableResponse());
    }
    return respond(
      NextResponse.json({ message: 'backend_unreachable' }, { status: 502 }),
    );
  }

  logger.info('Segundo paso del login', {
    requestId,
    status: backendResponse.status,
  });

  if (backendResponse.ok) {
    // Los tokens solo viajan en las cookies del backend: el cuerpo no los repite al navegador.
    const response = NextResponse.json({ login: true });
    for (const setCookie of backendResponse.headers.getSetCookie()) {
      response.headers.append('set-cookie', setCookie);
    }
    response.headers.append('set-cookie', clearMfaChallengeCookie());
    return respond(response);
  }

  const text = await backendResponse.text();
  const response = new Response(text, {
    status: backendResponse.status,
    headers: { 'Content-Type': 'application/json' },
  });
  if (errorCodeOf(text) === CHALLENGE_EXPIRED) {
    response.headers.append('set-cookie', clearMfaChallengeCookie());
  }
  return respond(response);
}

function errorCodeOf(text: string): string | undefined {
  try {
    return extractErrorInfo(JSON.parse(text), '').errorCode;
  } catch {
    return undefined;
  }
}
