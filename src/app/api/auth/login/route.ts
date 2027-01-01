import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { env } from '@/core/config/env';
import { encryptPassword } from '@/core/auth/rsa-encrypt';
import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { clientDeviceHeaders } from '@/core/api-client/client-ip';
import { isBackendEnvelope } from '@/core/api-client/client';
import {
  ClientTokenError,
  clientUnavailableResponse,
  fetchAsClient,
} from '@/core/api-client/client-token';
import { fetchLoginNonce } from '@/core/auth/login-nonce';
import { mfaChallengeCookie } from '@/core/auth/mfa-challenge';
import { CAPTCHA_HEADER, captchaHeaders } from '@/core/captcha/header';
import { logger } from '@/core/logging/logger';
import {
  resolveRequestId,
  REQUEST_ID_HEADER,
} from '@/core/logging/request-context';

// Ruta dedicada (no pasa por el proxy genérico) porque necesita cifrar el password con RSA
// antes de reenviar al backend — ver documentation/architecture.md. El browser manda
// {email, password} en texto plano a NUESTRO dominio (HTTPS); acá se cifra recién.
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
});

/** `mfaToken` de un 200 con MFA pendiente; `null` en cualquier otra respuesta. */
function readMfaToken(responseBody: string): string | null {
  try {
    const body: unknown = JSON.parse(responseBody);
    const data = (isBackendEnvelope(body) ? body.data : body) as {
      mfaRequired?: unknown;
      mfaToken?: unknown;
    };
    return data.mfaRequired === true && typeof data.mfaToken === 'string'
      ? data.mfaToken
      : null;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  const requestId = resolveRequestId(request.headers);
  // Propaga el x-request-id a toda respuesta para correlación punta a punta con el cliente.
  const respond = (response: Response): Response => {
    response.headers.set(REQUEST_ID_HEADER, requestId);
    return response;
  };

  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    logger.warn('Login rechazado: payload inválido', { requestId });
    return respond(
      NextResponse.json(
        { message: 'Email o contraseña inválidos' },
        { status: 400 },
      ),
    );
  }
  const { email, password, rememberMe } = parsed.data;

  // `email` sirve de identificador de auditoría; `password`/`nonce` nunca se loguean (jamás se
  // pasan al logger — y si algún día se pasara el payload entero, la redacción los taparía igual).
  logger.info('Intento de login', {
    requestId,
    email,
    rememberMe: Boolean(rememberMe),
  });

  const clientHeaders = clientDeviceHeaders(request.headers);

  let nonce: string;
  try {
    nonce = await fetchLoginNonce(clientHeaders);
  } catch (error) {
    logger.error('No se pudo obtener el nonce de login', {
      requestId,
      email,
      err: error,
    });
    if (error instanceof ClientTokenError) {
      return respond(clientUnavailableResponse());
    }
    return respond(
      NextResponse.json(
        {
          message: 'Servicio de autenticación no disponible. Intentá de nuevo.',
        },
        { status: 502 },
      ),
    );
  }

  let backendResponse: Response;
  try {
    backendResponse = await fetchAsClient(
      `${env.BACKEND_API_URL}/${resolveBackendPath('auth/login')}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...clientHeaders,
          ...captchaHeaders(request.headers.get(CAPTCHA_HEADER)),
        },
        body: JSON.stringify({
          email,
          encryptedPassword: encryptPassword(
            JSON.stringify({ password, nonce }),
          ),
          rememberMe,
        }),
      },
    );
  } catch (error) {
    logger.error('Fallo de conexión con el backend durante el login', {
      requestId,
      email,
      err: error,
    });
    if (error instanceof ClientTokenError) {
      return respond(clientUnavailableResponse());
    }
    return respond(
      NextResponse.json(
        {
          message: 'Servicio de autenticación no disponible. Intentá de nuevo.',
        },
        { status: 502 },
      ),
    );
  }

  if (backendResponse.ok) {
    logger.info('Login exitoso', {
      requestId,
      email,
      status: backendResponse.status,
    });
  } else {
    logger.warn('Login fallido', {
      requestId,
      email,
      status: backendResponse.status,
    });
  }

  const responseBody = await backendResponse.text();

  // Cuenta con MFA: todavía no hay sesión. El desafío queda en una cookie httpOnly (ver
  // `core/auth/mfa-challenge.ts`) y al navegador solo le llega que falta el segundo factor.
  const mfaToken = backendResponse.ok ? readMfaToken(responseBody) : null;
  if (mfaToken) {
    const challenge = NextResponse.json({ mfaRequired: true });
    challenge.headers.append('set-cookie', mfaChallengeCookie(mfaToken));
    return respond(challenge);
  }

  const response = new Response(responseBody, {
    status: backendResponse.status,
    headers: { 'Content-Type': 'application/json' },
  });

  for (const setCookie of backendResponse.headers.getSetCookie()) {
    response.headers.append('set-cookie', setCookie);
  }

  return respond(response);
}
