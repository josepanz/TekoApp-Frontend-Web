import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { env } from '@/core/config/env';
import { encryptPassword } from '@/core/auth/rsa-encrypt';
import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { clientDeviceHeaders } from '@/core/api-client/client-ip';
import { isBackendEnvelope } from '@/core/api-client/client';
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

// Pide al backend un nonce anti-replay de uso único (TTL corto) y lo devuelve. Se manda
// DENTRO del payload cifrado (ver más abajo) — el backend lo consume atómicamente antes de
// validar la contraseña, así que un request de login capturado no puede reenviarse tal cual.
async function fetchLoginNonce(
  basicAuth: string,
  clientHeaders: Record<string, string>,
): Promise<string> {
  const response = await fetch(
    `${env.BACKEND_API_URL}/${resolveBackendPath('auth/nonce')}`,
    {
      method: 'POST',
      headers: { Authorization: `Basic ${basicAuth}`, ...clientHeaders },
    },
  );

  if (!response.ok) {
    throw new Error(
      `No se pudo obtener el nonce de login (${response.status})`,
    );
  }

  const body: unknown = await response.json();
  const { nonce } = isBackendEnvelope<{ nonce: string }>(body)
    ? body.data
    : (body as { nonce: string });

  return nonce;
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

  const basicAuth = Buffer.from(
    `${env.BACKEND_CLIENT_ID}:${env.BACKEND_CLIENT_SECRET}`,
  ).toString('base64');

  const clientHeaders = clientDeviceHeaders(request.headers);

  let nonce: string;
  try {
    nonce = await fetchLoginNonce(basicAuth, clientHeaders);
  } catch (error) {
    logger.error('No se pudo obtener el nonce de login', {
      requestId,
      email,
      err: error,
    });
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
    backendResponse = await fetch(
      `${env.BACKEND_API_URL}/${resolveBackendPath('auth/login')}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${basicAuth}`,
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
  const response = new Response(responseBody, {
    status: backendResponse.status,
    headers: { 'Content-Type': 'application/json' },
  });

  for (const setCookie of backendResponse.headers.getSetCookie()) {
    response.headers.append('set-cookie', setCookie);
  }

  return respond(response);
}
