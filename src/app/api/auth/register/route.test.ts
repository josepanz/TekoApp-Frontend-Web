/**
 * Suite: BFF `POST /api/auth/register` - headers enviados al backend.
 * Casos: CP-WEB-SEC-333 (ver test/qa/casos/CP-SEC.md); CP-WEB-CAP-021 (CP-CAP.md)
 * Tipo: unitaria   Prioridad: P1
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
  encryptPassword: () => 'cifrado',
}));
vi.mock('@/core/logging/logger', () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

import { POST } from './route';
import { primeClientTokenCache } from '@/core/api-client/client-token';

describe('POST /api/auth/register', () => {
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
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': '203.0.113.7',
        'x-teko-client-ip': '1.2.3.4',
        'x-teko-client-token': 'inventado',
      },
      body: JSON.stringify({
        firstName: 'A',
        lastName: 'B',
        email: 'a@b.com',
        phoneNumber: '0981',
        password: 'password1',
        confirmPassword: 'password1',
        acceptTerms: true,
      }),
    });

    // Act
    await POST(request);

    // Assert
    expect(fetchMock).toHaveBeenCalledTimes(1);
    for (const [, init] of fetchMock.mock.calls) {
      const headers = new Headers(init?.headers);
      expect(headers.get('x-teko-client-ip')).toBe('203.0.113.7');
      expect(headers.get('authorization')).toBe('Bearer m2m-token');
    }
  });

  it('CP-WEB-CAP-021 reenvía X-Captcha-Token solo a la llamada protegida', async () => {
    // Arrange
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(
        async () => new Response(JSON.stringify({ nonce: 'n-1' })),
      );
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-captcha-token': 'tok-1',
      },
      body: JSON.stringify({
        firstName: 'A',
        lastName: 'B',
        email: 'a@b.com',
        phoneNumber: '0981',
        password: 'password1',
        confirmPassword: 'password1',
        acceptTerms: true,
      }),
    });

    // Act
    await POST(request);

    // Assert
    const sent = fetchMock.mock.calls.map(([, init]) =>
      new Headers(init?.headers).get('x-captcha-token'),
    );
    expect(sent).toEqual(['tok-1']);
  });
});
