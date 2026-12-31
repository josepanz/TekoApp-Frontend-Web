import 'server-only';
import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { isBackendEnvelope } from '@/core/api-client/client';
import { env } from '@/core/config/env';

/** Header `Authorization: Basic` del cliente Web ante el backend. */
export function clientBasicAuth(): string {
  const basic = Buffer.from(
    `${env.BACKEND_CLIENT_ID}:${env.BACKEND_CLIENT_SECRET}`,
  ).toString('base64');
  return `Basic ${basic}`;
}

/**
 * Pide al backend un nonce anti-replay de uso único (TTL corto). Viaja DENTRO del payload cifrado
 * junto a la contraseña: el backend lo consume atómicamente, así que un pedido capturado no puede
 * reenviarse tal cual.
 */
export async function fetchLoginNonce(
  clientHeaders: Record<string, string>,
): Promise<string> {
  const response = await fetch(
    `${env.BACKEND_API_URL}/${resolveBackendPath('auth/nonce')}`,
    {
      method: 'POST',
      headers: { Authorization: clientBasicAuth(), ...clientHeaders },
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
