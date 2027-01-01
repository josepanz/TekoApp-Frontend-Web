/**
 * Suite: BFF `POST /api/auth/login` - headers enviados al backend.
 * Casos: CP-WEB-SEC-333 (ver test/qa/casos/CP-SEC.md); CP-WEB-CAP-020 (CP-CAP.md); CP-WEB-MFA-001 (CP-MFA.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: `fetch`, `env` y el cifrado RSA mockeados; sin backend real.
 */
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/core/config/env', () => ({
  env: {
    BACKEND_API_URL: 'http://backend.test/api',
    GUARDIAN_ISSUER: 'http://guardian.test',
    GUARDIAN_CLIENT_ID: 'tekoapp-web',
    GUARDIAN_CLIENT_SECRET: 's3cret',
  },
}));
vi.mock('@/core/auth/rsa-encrypt', () => ({
  encryptPassword: () => 'cifrado',
}));
vi.mock('@/core/logging/logger', () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

import { POST } from './route';
import {
  primeClientTokenCache,
  resetClientTokenCache,
} from '@/core/api-client/client-token';

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    primeClientTokenCache('m2m-token');
  });

  it('envía la IP real y el token de cliente, no los X-Teko-* del navegador', async () => {
    // Arrange
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(
        async () => new Response(JSON.stringify({ nonce: 'n-1' })),
      );
    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': '203.0.113.7',
        'x-teko-client-ip': '1.2.3.4',
        'x-teko-client-token': 'inventado',
      },
      body: JSON.stringify({ email: 'a@b.com', password: 'x' }),
    });

    // Act
    await POST(request);

    // Assert
    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [, init] of fetchMock.mock.calls) {
      const headers = new Headers(init?.headers);
      expect(headers.get('x-teko-client-ip')).toBe('203.0.113.7');
      expect(headers.get('authorization')).toBe('Bearer m2m-token');
    }
  });

  it('CP-WEB-CAP-020 reenvía X-Captcha-Token solo a la llamada protegida', async () => {
    // Arrange
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(
        async () => new Response(JSON.stringify({ nonce: 'n-1' })),
      );
    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-captcha-token': 'tok-1',
      },
      body: JSON.stringify({ email: 'a@b.com', password: 'x' }),
    });

    // Act
    await POST(request);

    // Assert
    const sent = fetchMock.mock.calls.map(([, init]) =>
      new Headers(init?.headers).get('x-captcha-token'),
    );
    expect(sent).toEqual([null, 'tok-1']);
  });

  it('CP-WEB-MFA-001 con MFA pendiente guarda el desafío en cookie httpOnly y no lo expone ni abre sesión', async () => {
    // Arrange
    const backend = new Response(
      JSON.stringify({
        success: true,
        data: { mfaRequired: true, mfaToken: 'desafio-1' },
      }),
    );
    backend.headers.append('set-cookie', 'accessToken=no-deberia; HttpOnly');
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ nonce: 'n-1' })))
      .mockResolvedValueOnce(backend);

    // Act
    const response = await POST(
      new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'a@b.com', password: 'x' }),
      }),
    );

    // Assert
    expect(await response.json()).toEqual({ mfaRequired: true });
    const cookies = response.headers.getSetCookie();
    expect(cookies).toHaveLength(1);
    expect(cookies[0]).toBe(
      'mfaChallenge=desafio-1; Max-Age=300; Path=/api/auth/login/mfa; HttpOnly; Secure; SameSite=Strict',
    );
  });

  it('CP-WEB-M2M-013: con el emisor de tokens caído responde 503 y no llama al backend', async () => {
    // Arrange
    resetClientTokenCache();
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('ECONNREFUSED'));

    // Act
    const response = await POST(
      new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'a@b.com', password: 'x' }),
      }),
    );

    // Assert
    expect(response.status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
