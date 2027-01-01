import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { proxyToBackend } from '@/core/api-client/backend-proxy';
import { clientDeviceHeaders } from '@/core/api-client/client-ip';
import { fetchLoginNonce } from '@/core/auth/login-nonce';
import { encryptPassword } from '@/core/auth/rsa-encrypt';
import { logger } from '@/core/logging/logger';
import {
  resolveRequestId,
  REQUEST_ID_HEADER,
} from '@/core/logging/request-context';

const enrollSchema = z.object({ password: z.string().min(1) });

const disableSchema = z
  .object({
    password: z.string().min(1),
    code: z.string().min(1).max(10).optional(),
    recoveryCode: z.string().min(1).max(32).optional(),
  })
  .refine(
    (data) => (data.code === undefined) !== (data.recoveryCode === undefined),
  );

const SCHEMAS = {
  'auth/mfa/enroll': enrollSchema,
  'auth/mfa/disable': disableSchema,
} as const;

/**
 * Operaciones del MFA que piden la contraseña: se cifra en el servidor igual que en el login
 * (`{ password, nonce }` con RSA-OAEP) y el pedido sigue por el proxy autenticado, que pone el
 * Bearer y renueva el access si hace falta. La contraseña y los códigos nunca se loguean.
 */
export async function forwardMfaPassword(
  request: NextRequest,
  path: keyof typeof SCHEMAS,
): Promise<Response> {
  const requestId = resolveRequestId(request.headers);
  const respond = (response: Response): Response => {
    response.headers.set(REQUEST_ID_HEADER, requestId);
    return response;
  };

  const parsed = SCHEMAS[path].safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return respond(
      NextResponse.json({ message: 'Datos inválidos' }, { status: 400 }),
    );
  }

  let nonce: string;
  try {
    nonce = await fetchLoginNonce(clientDeviceHeaders(request.headers));
  } catch (error) {
    logger.error('No se pudo obtener el nonce para el MFA', {
      requestId,
      path,
      err: error,
    });
    return respond(
      NextResponse.json({ message: 'backend_unreachable' }, { status: 502 }),
    );
  }

  const { password, ...rest } = parsed.data;
  return proxyToBackend(
    new NextRequest(request.url, {
      method: 'POST',
      headers: request.headers,
      body: JSON.stringify({
        ...rest,
        password: encryptPassword(JSON.stringify({ password, nonce })),
      }),
    }),
    path,
  );
}
