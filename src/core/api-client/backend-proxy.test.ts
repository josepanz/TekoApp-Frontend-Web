import { NextRequest } from 'next/server';
import { describe, expect, it, vi, beforeEach } from 'vitest';

const { loggerErrorMock, loggerInfoMock } = vi.hoisted(() => ({
  loggerErrorMock: vi.fn(),
  loggerInfoMock: vi.fn(),
}));

vi.mock('@/core/config/env', () => ({
  env: {
    BACKEND_API_URL: 'http://backend.test',
    GUARDIAN_ISSUER: 'http://guardian.test',
    GUARDIAN_CLIENT_ID: 'tekoapp-web',
    GUARDIAN_CLIENT_SECRET: 's3cret',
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
  requiresClientToken: (path: string) => path.startsWith('auth/email/'),
}));

import { clearRefreshRegistry } from '@/core/auth/refresh';
import { forwardableCookies, proxyToBackend } from './backend-proxy';
import {
  primeClientTokenCache,
  resetClientTokenCache,
} from '@/core/api-client/client-token';

function makeRequest(path: string): NextRequest {
  return new NextRequest(
    new URL(`/api/backend/${path}`, 'http://localhost:3000'),
  );
}

describe('proxyToBackend', () => {
  beforeEach(() => {
    primeClientTokenCache('m2m-token');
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

  it('envía la IP real del navegador y el token de cliente, sin copiar los X-Teko-* recibidos', async () => {
    // Arrange
    const fetchMock = vi.fn().mockResolvedValue(new Response(null));
    vi.stubGlobal('fetch', fetchMock);
    const request = new NextRequest('http://localhost:3000/api/backend/users', {
      headers: {
        'x-forwarded-for': '203.0.113.7',
        'x-teko-client-ip': '1.2.3.4',
        'x-teko-client-token': 'inventado',
        'x-teko-otro': 'x',
      },
    });

    // Act
    await proxyToBackend(request, 'users');

    // Assert
    const sent = fetchMock.mock.calls[0]?.[1].headers as Headers;
    expect(sent.get('x-teko-client-ip')).toBe('203.0.113.7');
    expect(sent.get('x-teko-client-token')).toBe('m2m-token');
    expect(sent.has('x-teko-otro')).toBe(false);
  });
});

describe('proxyToBackend: rutas previas a la sesión', () => {
  const PATH = 'auth/email/verify';
  const post = () =>
    new NextRequest(`http://localhost:3000/api/backend/${PATH}`, {
      method: 'POST',
      headers: {
        cookie: 'accessToken=jwt-usuario; refreshToken=rt',
        'x-forwarded-for': '203.0.113.7',
      },
      body: '{"token":"t"}',
    });

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    loggerErrorMock.mockClear();
    resetClientTokenCache();
  });

  it('CP-WEB-M2M-010: manda el token de cliente en Authorization y nunca el JWT del usuario', async () => {
    primeClientTokenCache('m2m-token');
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);

    await proxyToBackend(post(), PATH);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const sent = fetchMock.mock.calls[0]?.[1].headers as Headers;
    expect(sent.get('authorization')).toBe('Bearer m2m-token');
    expect(sent.get('x-teko-client-ip')).toBe('203.0.113.7');
    expect(sent.has('x-teko-client-token')).toBe(false);
  });

  it('CP-WEB-M2M-011: con el emisor caído responde 503 sin llamar al backend', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));
    vi.stubGlobal('fetch', fetchMock);

    const response = await proxyToBackend(post(), PATH);

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      message: 'Servicio de autenticación no disponible. Intentá de nuevo.',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'http://guardian.test/oauth2/token',
    );
  });
});

describe('proxyToBackend: renovación del access token', () => {
  const NEW_COOKIE = 'accessToken=nuevo; Path=/; HttpOnly';

  beforeEach(() => {
    primeClientTokenCache('m2m-token');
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
    expect(headers.get('cookie')).toBe('accessToken=nuevo');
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

describe('forwardableCookies', () => {
  it('CP-WEB-SEC-336: no reenvía refreshToken a las rutas que no lo leen', () => {
    expect(
      forwardableCookies(
        'accessToken=a; refreshToken=rt; NEXT_LOCALE=es',
        'users',
      ),
    ).toBe('accessToken=a; NEXT_LOCALE=es');
    expect(forwardableCookies('refreshToken=rt', 'services')).toBeNull();
    expect(forwardableCookies(null, 'services')).toBeNull();
  });

  it.each(['auth/refresh-token', 'auth/logout'])(
    'CP-WEB-SEC-336: lo conserva en %s',
    (path) => {
      expect(forwardableCookies('accessToken=a; refreshToken=rt', path)).toBe(
        'accessToken=a; refreshToken=rt',
      );
    },
  );

  it('CP-WEB-SEC-336: el proxy manda la cookie sin refreshToken al backend', async () => {
    primeClientTokenCache('m2m-token');
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);
    const request = new NextRequest(
      'http://localhost:3000/api/backend/users/me',
      {
        headers: { cookie: 'accessToken=jwt; refreshToken=rt' },
      },
    );

    await proxyToBackend(request, 'users/me');

    const sent = fetchMock.mock.calls.at(-1)?.[1].headers as Headers;
    expect(sent.get('cookie')).toBe('accessToken=jwt');
    expect(sent.get('authorization')).toBe('Bearer jwt');
  });
});
