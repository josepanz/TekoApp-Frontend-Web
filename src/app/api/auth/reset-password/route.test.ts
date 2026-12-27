/**
 * Suite: BFF `POST /api/auth/reset-password` - cifra y reenvía al backend.
 * Casos: CP-WEB-AUTH-144 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: `fetch`, `env` y el cifrado RSA mockeados; sin backend real.
 */
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { loggerMock } = vi.hoisted(() => ({
  loggerMock: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));
vi.mock('@/core/config/env', () => ({
  env: {
    BACKEND_API_URL: 'http://backend.test/api',
    BACKEND_CLIENT_ID: 'tekoapp-web',
    BACKEND_CLIENT_SECRET: 's3cret',
    BFF_FORWARD_SECRET: 'secreto-bff',
  },
}));
vi.mock('@/core/auth/rsa-encrypt', () => ({
  encryptPassword: (value: string) => `cifrado:${value}`,
}));
vi.mock('@/core/logging/logger', () => ({ logger: loggerMock }));

import { POST } from './route';

const valid = {
  token: 'tok-1',
  password: 'Sup3rSecreto!',
  confirmPassword: 'Sup3rSecreto!',
};

function makeRequest(body: unknown): NextRequest {
  return new NextRequest('http://localhost:3000/api/auth/reset-password', {
    method: 'POST',
    headers: { 'x-forwarded-for': '203.0.113.7' },
    body: JSON.stringify(body),
  });
}

describe('POST /api/auth/reset-password', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    Object.values(loggerMock).forEach((mock) => mock.mockClear());
  });

  it('cifra la contraseña y llama al backend con Basic Auth, sin correo', async () => {
    // Arrange
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ success: true })));

    // Act
    const response = await POST(makeRequest(valid));

    // Assert
    expect(response.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://backend.test/api/v1/auth/forgot-password');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(String(init.body))).toEqual({
      token: 'tok-1',
      encryptedNewPassword: 'cifrado:Sup3rSecreto!',
      encryptedConfirmPassword: 'cifrado:Sup3rSecreto!',
    });
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe(
      `Basic ${Buffer.from('tekoapp-web:s3cret').toString('base64')}`,
    );
    expect(headers.get('x-teko-client-ip')).toBe('203.0.113.7');
  });

  it('nunca escribe el token ni la contraseña en los logs', async () => {
    // Arrange
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('{}', { status: 401 }),
    );

    // Act
    const response = await POST(makeRequest(valid));

    // Assert
    expect(response.status).toBe(401);
    const logged = JSON.stringify(
      Object.values(loggerMock).flatMap((mock) => mock.mock.calls),
    );
    expect(logged).not.toContain('tok-1');
    expect(logged).not.toContain('Sup3rSecreto!');
  });

  it.each([
    { ...valid, token: '' },
    { ...valid, password: 'corta', confirmPassword: 'corta' },
    { ...valid, confirmPassword: 'distinta1' },
  ])('responde 400 sin llamar al backend ante %j', async (body) => {
    // Arrange
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    // Act
    const response = await POST(makeRequest(body));

    // Assert
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('responde 502 si el backend no contesta', async () => {
    // Arrange
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('ECONNREFUSED'));

    // Act
    const response = await POST(makeRequest(valid));

    // Assert
    expect(response.status).toBe(502);
  });
});
