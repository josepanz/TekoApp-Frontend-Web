/**
 * Suite: BFF `POST /api/auth/login/mfa` (segundo paso del login).
 * Casos: CP-WEB-MFA-002..005 (ver test/qa/casos/CP-MFA.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: `fetch` y `env` mockeados; sin backend real.
 */
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/core/config/env', () => ({
  env: {
    BACKEND_API_URL: 'http://backend.test/api',
  },
}));
vi.mock('@/core/logging/logger', () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

import { POST } from './route';
import { primeClientTokenCache } from '@/core/api-client/client-token';

function request(body: object, cookie = 'mfaChallenge=desafio-1') {
  return new NextRequest('http://localhost:3000/api/auth/login/mfa', {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify(body),
  });
}

const backendError = (errorCode: string) =>
  new Response(
    JSON.stringify({
      success: false,
      error: { code: 401, message: 'x', errorCode },
    }),
    { status: 401 },
  );

describe('POST /api/auth/login/mfa', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    primeClientTokenCache('m2m-token');
  });

  it('manda el desafío de la cookie con token de cliente y entrega las cookies de sesión sin repetir tokens', async () => {
    // Arrange
    const backend = new Response(
      JSON.stringify({
        success: true,
        data: { login: true, accessToken: 'jwt' },
      }),
    );
    backend.headers.append('set-cookie', 'accessToken=jwt; HttpOnly');
    backend.headers.append('set-cookie', 'refreshToken=r; HttpOnly');
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(backend);

    // Act
    const response = await POST(request({ code: '123456' }));

    // Assert
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://backend.test/api/v1/auth/login/mfa');
    expect(new Headers(init?.headers).get('authorization')).toBe(
      'Bearer m2m-token',
    );
    expect(JSON.parse(String(init?.body))).toEqual({
      mfaToken: 'desafio-1',
      code: '123456',
    });
    expect(await response.json()).toEqual({ login: true });
    const cookies = response.headers.getSetCookie();
    expect(cookies).toEqual(
      expect.arrayContaining([
        'accessToken=jwt; HttpOnly',
        'refreshToken=r; HttpOnly',
        expect.stringMatching(/^mfaChallenge=; Max-Age=0/),
      ]),
    );
  });

  it('sin cookie de desafío responde MFA_CHALLENGE_EXPIRED sin llamar al backend', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    const response = await POST(request({ code: '123456' }, ''));

    expect(response.status).toBe(401);
    expect((await response.json()).error.errorCode).toBe(
      'MFA_CHALLENGE_EXPIRED',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('borra la cookie solo cuando el desafío venció, no ante un código inválido', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    fetchMock.mockResolvedValueOnce(backendError('MFA_INVALID_CODE'));
    const invalid = await POST(request({ code: '000000' }));
    fetchMock.mockResolvedValueOnce(backendError('MFA_CHALLENGE_EXPIRED'));
    const expired = await POST(request({ code: '000000' }));

    expect(invalid.headers.getSetCookie()).toEqual([]);
    expect(expired.headers.getSetCookie()[0]).toMatch(/Max-Age=0/);
  });

  it.each([{}, { code: '123456', recoveryCode: 'abcde-fgh23' }])(
    'rechaza con 400 si no llega exactamente un segundo factor: %o',
    async (body) => {
      const fetchMock = vi.spyOn(globalThis, 'fetch');

      const response = await POST(request(body));

      expect(response.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('ante un backend caído responde 502', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('down'));

    const response = await POST(request({ recoveryCode: 'abcde-fgh23' }));

    expect(response.status).toBe(502);
  });
});
