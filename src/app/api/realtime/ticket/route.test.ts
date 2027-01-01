/**
 * Suite: BFF `GET /api/realtime/ticket` - pide al backend un ticket de un solo uso para el socket.
 * Casos: CP-WEB-TRK-317..319 (ver test/qa/casos/CP-TRK.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: `fetch` global, `env` y `logger` mockeados; sin backend real.
 * Trazabilidad: contrato `POST /realtime/ticket` (`{ ticket, expiresIn }`, envuelto como toda respuesta)
 */
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const logger = vi.hoisted(() => ({
  error: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  debug: vi.fn(),
}));
vi.mock('@/core/logging/logger', () => ({ logger }));
vi.mock('@/core/config/env', () => ({
  env: {
    BACKEND_API_URL: 'http://backend.test/api',
    BACKEND_SOCKET_URL: 'http://socket.test',
  },
}));

import { GET } from './route';
import { primeClientTokenCache } from '@/core/api-client/client-token';

function makeRequest(cookie?: string): NextRequest {
  return new NextRequest('http://localhost:3000/api/realtime/ticket', {
    headers: {
      'x-forwarded-for': '203.0.113.7',
      'x-teko-client-token': 'inventado',
      ...(cookie ? { cookie } : {}),
    },
  });
}

function envelope(data: unknown): Response {
  return Response.json({ success: true, data }, { status: 201 });
}

function loggedText(): string {
  return JSON.stringify(
    Object.values(logger).flatMap((fn) => fn.mock.calls as unknown[]),
  );
}

describe('GET /api/realtime/ticket', () => {
  beforeEach(() => {
    primeClientTokenCache('m2m-token');
    vi.restoreAllMocks();
    Object.values(logger).forEach((fn) => fn.mockReset());
  });

  it('CP-WEB-TRK-317: devuelve el ticket y la url, sin exponer el access token', async () => {
    // Arrange
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(envelope({ ticket: 'tk-unico', expiresIn: 60 }));

    // Act
    const response = await GET(makeRequest('accessToken=at-secreto'));
    const body = await response.text();

    // Assert
    expect(response.status).toBe(200);
    expect(JSON.parse(body)).toEqual({
      ticket: 'tk-unico',
      url: 'http://socket.test',
    });
    expect(body).not.toContain('at-secreto');
    expect(response.headers.get('cache-control')).toBe('no-store');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://backend.test/api/v1/realtime/ticket');
    expect(init.method).toBe('POST');
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe('Bearer at-secreto');
    expect(headers.get('x-teko-client-ip')).toBe('203.0.113.7');
    expect(headers.get('x-teko-client-token')).toBe('m2m-token');
    expect(loggedText()).not.toContain('at-secreto');
    expect(loggedText()).not.toContain('tk-unico');
  });

  it('CP-WEB-TRK-318: sin sesión responde 401 y no llama al backend', async () => {
    // Arrange
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    // Act
    const response = await GET(makeRequest());

    // Assert
    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [401, 401, null],
    [429, 429, '30'],
    [403, 502, null],
    [500, 502, null],
  ])(
    'CP-WEB-TRK-319: ante un %i del backend responde %i',
    async (backendStatus, expected, retryAfter) => {
      // Arrange
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response('detalle interno', {
          status: backendStatus,
          headers: retryAfter ? { 'retry-after': retryAfter } : {},
        }),
      );

      // Act
      const response = await GET(makeRequest('accessToken=at'));

      // Assert
      expect(response.status).toBe(expected);
      expect(response.headers.get('retry-after')).toBe(retryAfter);
      expect(await response.text()).not.toContain('detalle interno');
    },
  );

  it('CP-WEB-TRK-319: con el backend caído responde 502', async () => {
    // Arrange
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('ECONNREFUSED'));

    // Act
    const response = await GET(makeRequest('accessToken=at'));

    // Assert
    expect(response.status).toBe(502);
  });

  it('CP-WEB-TRK-319: una respuesta sin ticket responde 502', async () => {
    // Arrange
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(envelope({}));

    // Act
    const response = await GET(makeRequest('accessToken=at'));

    // Assert
    expect(response.status).toBe(502);
  });

  it('CP-WEB-TRK-324: con el access por vencer lo renueva antes de pedir el ticket', async () => {
    // Arrange
    const exp = Math.floor(Date.now() / 1000) + 5;
    const expiring = `h.${Buffer.from(JSON.stringify({ exp })).toString('base64url')}.f`;
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        Response.json(
          { success: true, data: { accessToken: 'at-nuevo' } },
          { headers: { 'set-cookie': 'accessToken=at-nuevo; Path=/' } },
        ),
      )
      .mockResolvedValueOnce(envelope({ ticket: 'tk', expiresIn: 60 }));

    // Act
    const response = await GET(
      makeRequest(`accessToken=${expiring}; refreshToken=rt`),
    );

    // Assert
    expect(response.status).toBe(200);
    expect(response.headers.getSetCookie()).toEqual([
      'accessToken=at-nuevo; Path=/',
    ]);
    const [, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(new Headers(init.headers).get('authorization')).toBe(
      'Bearer at-nuevo',
    );
  });

  it('CP-WEB-TRK-325: si el backend cae después de renovar, el 502 lleva las cookies nuevas', async () => {
    // Arrange
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        Response.json(
          { success: true, data: { accessToken: 'at-nuevo' } },
          { headers: { 'set-cookie': 'refreshToken=rotado; Path=/' } },
        ),
      )
      .mockRejectedValueOnce(new Error('ECONNRESET'));

    // Act
    const response = await GET(makeRequest('refreshToken=rt-caida'));

    // Assert
    expect(response.status).toBe(502);
    expect(response.headers.getSetCookie()).toEqual([
      'refreshToken=rotado; Path=/',
    ]);
  });
});
