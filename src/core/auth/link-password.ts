import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { env } from '@/core/config/env';
import { encryptPassword } from '@/core/auth/rsa-encrypt';
import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { clientIpHeaders } from '@/core/api-client/client-ip';
import {
  ClientTokenError,
  clientUnavailableResponse,
  fetchAsClient,
} from '@/core/api-client/client-token';
import { logger } from '@/core/logging/logger';
import {
  resolveRequestId,
  REQUEST_ID_HEADER,
} from '@/core/logging/request-context';
import { PASSWORD_MIN_LENGTH } from '@/features/auth/password-rules';

const schema = z
  .object({
    token: z.string().min(1).max(2048),
    password: z.string().min(PASSWORD_MIN_LENGTH),
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.password === data.confirmPassword);

/** `reset`: `PUT auth/forgot-password`. `set`: `POST auth/create-password`. */
const TARGETS = {
  reset: {
    method: 'PUT',
    path: 'auth/forgot-password',
    body: (token: string, password: string) => ({
      token,
      encryptedNewPassword: encryptPassword(password),
      encryptedConfirmPassword: encryptPassword(password),
    }),
  },
  set: {
    method: 'POST',
    path: 'auth/create-password',
    // Sin correo: el backend resuelve el usuario a partir del link.
    body: (token: string, password: string) => ({
      token,
      encryptedPassword: encryptPassword(password),
    }),
  },
} as const;

/**
 * Nueva contraseña desde un link de correo: cifra en el servidor y reenvía al backend. Ni el
 * token ni la contraseña se loguean.
 */
export async function forwardLinkPassword(
  request: NextRequest,
  kind: keyof typeof TARGETS,
): Promise<Response> {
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

  const target = TARGETS[kind];
  let backendResponse: Response;
  try {
    backendResponse = await fetchAsClient(
      `${env.BACKEND_API_URL}/${resolveBackendPath(target.path)}`,
      {
        method: target.method,
        headers: {
          'Content-Type': 'application/json',
          ...clientIpHeaders(request.headers),
        },
        body: JSON.stringify(
          target.body(parsed.data.token, parsed.data.password),
        ),
      },
    );
  } catch (error) {
    logger.error('Fallo de conexión con el backend al guardar la contraseña', {
      requestId,
      kind,
      err: error,
    });
    if (error instanceof ClientTokenError) {
      return respond(clientUnavailableResponse());
    }
    return respond(
      NextResponse.json({ message: 'backend_unreachable' }, { status: 502 }),
    );
  }

  logger.info('Contraseña desde link de correo', {
    requestId,
    kind,
    status: backendResponse.status,
  });

  return respond(
    new Response(await backendResponse.text(), {
      status: backendResponse.status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
}
