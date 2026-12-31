/**
 * Suite: reenvío al backend de las operaciones de MFA que piden contraseña.
 * Casos: CP-WEB-MFA-006..007 (ver test/qa/casos/CP-MFA.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: `fetch`, `env` y el cifrado RSA mockeados; sin backend real.
 */
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/core/config/env', () => ({
  env: {
    BACKEND_API_URL: 'http://backend.test/api',
  },
}));
vi.mock('@/core/auth/rsa-encrypt', () => ({
  encryptPassword: (value: string) => `cifrado(${value})`,
}));
vi.mock('@/core/logging/logger', () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

import { forwardMfaPassword } from './mfa-password-forward';
import { primeClientTokenCache } from '@/core/api-client/client-token';

const request = (body: object) =>
  new NextRequest('http://localhost:3000/api/auth/mfa/x', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      cookie: 'accessToken=jwt',
    },
    body: JSON.stringify(body),
  });

describe('forwardMfaPassword', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    primeClientTokenCache('m2m-token');
  });

  it('cifra contraseña y nonce como en el login y llama con el Bearer de la sesión', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ nonce: 'n-1' })))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    const response = await forwardMfaPassword(
      request({ password: 'secreta', code: '123456' }),
      'auth/mfa/disable',
    );

    expect(response.status).toBe(204);
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe('http://backend.test/api/v1/auth/mfa/disable');
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer jwt');
    const sent = JSON.parse(
      new TextDecoder().decode(
        await new Response(init?.body as BodyInit).arrayBuffer(),
      ),
    );
    expect(sent).toEqual({
      code: '123456',
      password: 'cifrado({"password":"secreta","nonce":"n-1"})',
    });
  });

  it('rechaza con 400 un cuerpo sin segundo factor al desactivar', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    const response = await forwardMfaPassword(
      request({ password: 'secreta' }),
      'auth/mfa/disable',
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('si no consigue el nonce responde 502', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(null, { status: 500 }),
    );

    const response = await forwardMfaPassword(
      request({ password: 'secreta' }),
      'auth/mfa/enroll',
    );

    expect(response.status).toBe(502);
  });
});
