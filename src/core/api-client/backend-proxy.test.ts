import { NextRequest } from 'next/server';
import { describe, expect, it, vi, beforeEach } from 'vitest';

const { loggerErrorMock, loggerInfoMock } = vi.hoisted(() => ({
  loggerErrorMock: vi.fn(),
  loggerInfoMock: vi.fn(),
}));

vi.mock('@/core/config/env', () => ({
  env: {
    BACKEND_API_URL: 'http://backend.test',
    BFF_FORWARD_SECRET: 'secreto-bff',
  },
}));

vi.mock('@/core/logging/logger', () => ({
  logger: {
    error: loggerErrorMock,
    info: loggerInfoMock,
    warn: vi.fn(),
    debug: vi.fn(),
  },
}));

vi.mock('@/core/api-client/backend-paths', () => ({
  resolveBackendPath: (path: string) => path,
  requiresBasicAuth: () => false,
}));

import { clearRefreshRegistry } from '@/core/auth/refresh';
import { proxyToBackend } from './backend-proxy';

function makeRequest(path: string): NextRequest {
  return new NextRequest(
    new URL(`/api/backend/${path}`, 'http://localhost:3000'),
  );
}

describe('proxyToBackend', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    loggerErrorMock.mockClear();
    loggerInfoMock.mockClear();
  });

  it('devuelve 502 con un cuerpo estructurado cuando el backend no responde (caido, DNS, timeout)', async () => {
    // Arrange
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('ECONNREFUSED')),
    );
    const request = makeRequest('professionals');

    // Act
    const response = await proxyToBackend(request, 'professionals');
    const body = await response.json();

    // Assert
    expect(response.status).toBe(502);
    expect(body).toEqual({ message: 'backend_unreachable' });
  });

  it('logea el detalle real del error antes de devolver el 502 generico', async () => {
    // Arrange
    const connectionError = new Error('ECONNREFUSED');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(connectionError));
    const request = makeRequest('professionals');

    // Act
    await proxyToBackend(request, 'professionals');

    // Assert
    expect(loggerErrorMock).toHaveBeenCalledWith(
      'Fallo de conexión con el backend en el proxy',
      expect.objectContaining({ err: connectionError, path: 'professionals' }),
    );
  });

  it('reenvia la respuesta del backend sin cambios cuando este responde (aunque sea un error)', async () => {
    // Arrange
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'No autorizado' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    );
    const request = makeRequest('professionals');

    // Act
    const response = await proxyToBackend(request, 'professionals');

    // Assert
    expect(response.status).toBe(401);
    expect(loggerErrorMock).not.toHaveBeenCalled();
  });

  it('envía la IP real del navegador y la clave del BFF, sin copiar los X-Teko-* recibidos', async () => {
    // Arrange
    const fetchMock = vi.fn().mockResolvedValue(new Response(null));
    vi.stubGlobal('fetch', fetchMock);
    const request = new NextRequest('http://localhost:3000/api/backend/users', {
      headers: {
        'x-forwarded-for': '203.0.113.7',
        'x-teko-client-ip': '1.2.3.4',
        'x-teko-bff-key': 'inventado',
        'x-teko-otro': 'x',
      },
    });

    // Act
    await proxyToBackend(request, 'users');

    // Assert
    const sent = fetchMock.mock.calls[0]?.[1].headers as Headers;
    expect(sent.get('x-teko-client-ip')).toBe('203.0.113.7');
    expect(sent.get('x-teko-bff-key')).toBe('secreto-bff');
    expect(sent.has('x-teko-otro')).toBe(false);
  });
});

describe('proxyToBackend: renovación del access token', () => {
  const NEW_COOKIE = 'accessToken=nuevo; Path=/; HttpOnly';

  beforeEach(() => {
    vi.restoreAllMocks();
    loggerErrorMock.mockClear();
    clearRefreshRegistry();
  });

  it('CP-WEB-AUTH-345: si el backend cae después de rotar, el 502 lleva las cookies nuevas', async () => {
    // Arrange
    const failure = new Error('ECONNRESET');
    const rotated = 'refreshToken=rotado; Path=/; HttpOnly';
    const headers = new Headers();
    headers.append('set-cookie', NEW_COOKIE);
    headers.append('set-cookie', rotated);
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json(
            { success: true, data: { accessToken: 'nuevo' } },
            { status: 201, headers },
          ),
        )
        .mockRejectedValueOnce(failure),
    );
    const request = new NextRequest('http://localhost:3000/api/backend/users', {
      headers: { cookie: 'refreshToken=rt' },
    });

    // Act
    const response = await proxyToBackend(request, 'users');

    // Assert
    expect(response.status).toBe(502);
    expect(response.headers.getSetCookie()).toEqual([NEW_COOKIE, rotated]);
    expect(loggerErrorMock).toHaveBeenCalledWith(
      'Fallo de conexión con el backend en el proxy',
      expect.objectContaining({ err: failure }),
    );
  });

  it('CP-WEB-AUTH-317: reintenta con el access renovado conservando el body y propaga la cookie', async () => {
    // Arrange
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(
        Response.json(
          { success: true, data: { accessToken: 'nuevo' } },
          { status: 201, headers: { 'set-cookie': NEW_COOKIE } },
        ),
      )
      .mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);
    const request = new NextRequest('http://localhost:3000/api/backend/users', {
      method: 'POST',
      headers: { cookie: 'accessToken=viejo; refreshToken=rt' },
      body: '{"a":1}',
    });

    // Act
    const response = await proxyToBackend(request, 'users');

    // Assert
    expect(response.status).toBe(200);
    expect(response.headers.getSetCookie()).toEqual([NEW_COOKIE]);
    const retry = fetchMock.mock.calls[2]?.[1] as RequestInit;
    const headers = retry.headers as Headers;
    expect(headers.get('authorization')).toBe('Bearer nuevo');
    expect(headers.get('cookie')).toBe('accessToken=nuevo; refreshToken=rt');
    expect(new TextDecoder().decode(retry.body as ArrayBuffer)).toBe('{"a":1}');
  });
  it.each([
    ['tok-1', 'tok-1'],
    ['x'.repeat(4097), null],
  ])(
    'CP-WEB-CAP-022 reenvía X-Captcha-Token (y descarta uno imposible)',
    async (token, expected) => {
      // Arrange
      const fetchMock = vi.fn().mockResolvedValue(new Response('{}'));
      vi.stubGlobal('fetch', fetchMock);
      const request = new NextRequest(
        'http://localhost:3000/api/backend/auth/email/send-password-reset',
        { method: 'POST', headers: { 'x-captcha-token': token } },
      );

      // Act
      await proxyToBackend(request, 'auth/email/send-password-reset');

      // Assert
      const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(new Headers(init.headers).get('x-captcha-token')).toBe(expected);
    },
  );
});
