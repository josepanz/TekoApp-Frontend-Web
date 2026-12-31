/**
 * Suite: renovación silenciosa del access token en el BFF (`fetchWithSession`).
 * Casos: CP-WEB-AUTH-310..314, 321, 330, 340..344 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: `fetch` global, `env` y `logger` mockeados; sin backend real.
 * Trazabilidad: contrato `POST /auth/refresh-token` (token de cliente + cookie `refreshToken`)
 */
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
    GUARDIAN_ISSUER: 'http://guardian.test',
    GUARDIAN_CLIENT_ID: 'tekoapp-web',
    GUARDIAN_CLIENT_SECRET: 's3cret',
  },
}));

import {
  clearRefreshRegistry,
  fetchWithSession,
  isExpiring,
  refreshSession,
  SessionSendError,
} from './refresh';
import {
  primeClientTokenCache,
  resetClientTokenCache,
} from '@/core/api-client/client-token';

const jwt = (secondsLeft: number) =>
  `h.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + secondsLeft })).toString('base64url')}.f`;

const NEW_COOKIE =
  'accessToken=nuevo; Max-Age=900; Path=/; HttpOnly; Secure; SameSite=Strict';

function refreshOk(extraCookies: string[] = []): Response {
  const headers = new Headers();
  for (const c of [NEW_COOKIE, ...extraCookies])
    headers.append('set-cookie', c);
  return Response.json(
    { success: true, data: { accessToken: 'nuevo' } },
    { status: 201, headers },
  );
}

const incoming = new Headers({ 'x-forwarded-for': '203.0.113.7' });
const run = (
  session: { accessToken?: string; refreshToken?: string },
  send: (token: string | undefined) => Promise<Response>,
  path = 'users',
) => fetchWithSession({ ...session, path, headers: incoming }, send);

const status = (code: number) => new Response(null, { status: code });

describe('isExpiring', () => {
  it('CP-WEB-AUTH-310: es verdadero a menos de 30 s del vencimiento y falso antes o sin exp', () => {
    expect(isExpiring(jwt(10))).toBe(true);
    expect(isExpiring(jwt(-5))).toBe(true);
    expect(isExpiring(jwt(600))).toBe(false);
    expect(isExpiring('opaco')).toBe(false);
  });
});

describe('fetchWithSession', () => {
  const spyFetch = () => vi.spyOn(globalThis, 'fetch');
  let fetchMock: ReturnType<typeof spyFetch>;

  beforeEach(() => {
    primeClientTokenCache('m2m-token');
    vi.restoreAllMocks();
    vi.useRealTimers();
    clearRefreshRegistry();
    Object.values(logger).forEach((fn) => fn.mockReset());
    fetchMock = spyFetch();
  });

  it('CP-WEB-AUTH-311: ante un 401 renueva el access, reintenta una vez y devuelve las cookies del backend', async () => {
    // Arrange
    fetchMock.mockResolvedValue(
      refreshOk(['refreshToken=rotado; Path=/; HttpOnly']),
    );
    const send = vi
      .fn()
      .mockResolvedValueOnce(status(401))
      .mockResolvedValueOnce(status(200));

    // Act
    const result = await run(
      { accessToken: 'viejo', refreshToken: 'rt-secreto' },
      send,
    );

    // Assert
    expect(result.response.status).toBe(200);
    expect(send.mock.calls).toEqual([['viejo'], ['nuevo']]);
    expect(result.setCookies).toEqual([
      NEW_COOKIE,
      'refreshToken=rotado; Path=/; HttpOnly',
    ]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://backend.test/api/v1/auth/refresh-token');
    expect(init.method).toBe('POST');
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe('Bearer m2m-token');
    expect(headers.get('cookie')).toBe('refreshToken=rt-secreto');
    expect(headers.get('x-teko-client-ip')).toBe('203.0.113.7');
    const logged = JSON.stringify(
      Object.values(logger).flatMap((fn) => fn.mock.calls as unknown[]),
    );
    expect(logged).not.toContain('rt-secreto');
    expect(logged).not.toContain('nuevo');
  });

  it.each([undefined, jwt(10)])(
    'CP-WEB-AUTH-312: sin access o por vencer renueva antes de llamar',
    async (accessToken) => {
      // Arrange
      fetchMock.mockResolvedValue(refreshOk());
      const send = vi.fn().mockResolvedValue(status(200));

      // Act
      await run({ accessToken, refreshToken: 'rt' }, send);

      // Assert
      expect(send.mock.calls).toEqual([['nuevo']]);
    },
  );

  it('CP-WEB-AUTH-313: si el refresh responde 401 limpia las cookies de sesión y devuelve 401', async () => {
    // Arrange
    fetchMock.mockResolvedValue(status(401));
    const send = vi.fn().mockResolvedValue(status(401));

    // Act
    const result = await run(
      { accessToken: 'viejo', refreshToken: 'rt' },
      send,
    );

    // Assert
    expect(result.response.status).toBe(401);
    expect(send).toHaveBeenCalledTimes(1);
    expect(result.setCookies).toHaveLength(2);
    expect(result.setCookies.join()).toMatch(/accessToken=;.*Max-Age=0/);
    expect(result.setCookies.join()).toMatch(/refreshToken=;.*Max-Age=0/);
  });

  it('CP-WEB-AUTH-330: un 403 no renueva ni reintenta (la sesión sigue vigente)', async () => {
    // Arrange
    const send = vi.fn().mockResolvedValue(status(403));

    // Act
    const result = await run(
      { accessToken: jwt(600), refreshToken: 'rt-secreto' },
      send,
    );

    // Assert
    expect(result.response.status).toBe(403);
    expect(send).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.setCookies).toEqual([]);
  });

  it('CP-WEB-AUTH-314: sin refreshToken no intenta renovar', async () => {
    // Arrange
    const send = vi.fn().mockResolvedValue(status(401));

    // Act
    const result = await run({ accessToken: 'viejo' }, send);

    // Assert
    expect(result.response.status).toBe(401);
    expect(result.setCookies).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('CP-WEB-AUTH-314: reintenta una sola vez aunque el segundo intento vuelva a dar 401', async () => {
    // Arrange
    fetchMock.mockImplementation(async () => refreshOk());
    const send = vi.fn().mockImplementation(async () => status(401));

    // Act
    const result = await run(
      { accessToken: 'viejo', refreshToken: 'rt' },
      send,
    );

    // Assert
    expect(result.response.status).toBe(401);
    expect(send).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([429, 500])(
    'CP-WEB-AUTH-313: un %i del refresh conserva las cookies y deja el 401 original',
    async (code) => {
      // Arrange
      fetchMock.mockResolvedValue(status(code));
      const send = vi.fn().mockResolvedValue(status(401));

      // Act
      const result = await run(
        { accessToken: 'viejo', refreshToken: 'rt' },
        send,
      );

      // Assert
      expect(result.response.status).toBe(401);
      expect(result.setCookies).toEqual([]);
    },
  );

  it('CP-WEB-AUTH-313: sin access y con el backend caído responde 502, no 401', async () => {
    // Arrange
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));
    const send = vi.fn();

    // Act
    const result = await run({ refreshToken: 'rt' }, send);

    // Assert
    expect(result.response.status).toBe(502);
    expect(send).not.toHaveBeenCalled();
  });

  it.each([
    'auth/login',
    'auth/login/mfa',
    'auth/logout',
    'auth/change-password',
    'auth/refresh-token',
    'auth/email/verify',
  ])('CP-WEB-AUTH-321: en %s no renueva ni reintenta', async (path) => {
    // Arrange
    const send = vi.fn().mockResolvedValue(status(401));

    // Act
    const result = await run(
      { accessToken: jwt(5), refreshToken: 'rt' },
      send,
      path,
    );

    // Assert
    expect(result.response.status).toBe(401);
    expect(send).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    'auth/scope',
    'auth/me',
    'auth/me/deletion-request',
    'auth/sessions',
    'auth/sessions/abc',
    'auth/sessions/revoke-others',
    'auth/mfa',
    'auth/mfa/enroll/confirm',
    'auth/mfa/recovery-codes',
  ])('CP-WEB-AUTH-321: la sesión propia (%s) sí se renueva', async (path) => {
    // Arrange
    fetchMock.mockResolvedValue(refreshOk());
    const send = vi.fn().mockResolvedValue(status(200));

    // Act
    await run({ refreshToken: 'rt' }, send, path);

    // Assert
    expect(send.mock.calls).toEqual([['nuevo']]);
  });
});

describe('refresh con un solo vuelo', () => {
  const ROTATED = 'refreshToken=rotado; Path=/; HttpOnly';
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;

  beforeEach(() => {
    primeClientTokenCache('m2m-token');
    vi.restoreAllMocks();
    vi.useRealTimers();
    clearRefreshRegistry();
    fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => refreshOk([ROTATED]));
    vi.spyOn(globalThis, 'fetch').mockImplementation(fetchMock);
  });

  it('CP-WEB-AUTH-340: llamadas paralelas con el mismo refresh hacen un solo pedido y todas reciben las cookies rotadas', async () => {
    // Arrange
    const send = vi.fn().mockImplementation(async () => status(200));

    // Act
    const results = await Promise.all(
      Array.from({ length: 5 }, () => run({ refreshToken: 'rt' }, send)),
    );

    // Assert
    expect(fetchMock).toHaveBeenCalledTimes(1);
    for (const result of results) {
      expect(result.setCookies).toEqual([NEW_COOKIE, ROTATED]);
    }
  });

  it('CP-WEB-AUTH-341: refresh tokens distintos no comparten resultado', async () => {
    // Act
    await Promise.all([
      refreshSession('rt-a', incoming),
      refreshSession('rt-b', incoming),
    ]);

    // Assert
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('CP-WEB-AUTH-342: reutiliza el resultado durante 10 s y después vuelve a pedir', async () => {
    // Arrange
    vi.useFakeTimers();
    await refreshSession('rt', incoming);

    // Act
    await vi.advanceTimersByTimeAsync(9_000);
    await refreshSession('rt', incoming);
    const withinMemo = fetchMock.mock.calls.length;
    await vi.advanceTimersByTimeAsync(2_000);
    await refreshSession('rt', incoming);

    // Assert
    expect(withinMemo).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('CP-WEB-AUTH-343: un fallo del refresh no se memoriza', async () => {
    // Arrange
    fetchMock.mockResolvedValueOnce(status(500));

    // Act
    const first = await refreshSession('rt', incoming);
    const second = await refreshSession('rt', incoming);

    // Assert
    expect(first.kind).toBe('unavailable');
    expect(second.kind).toBe('ok');
  });

  it('CP-WEB-AUTH-344: conserva las cookies rotadas si la llamada posterior falla', async () => {
    // Arrange
    const failure = new Error('ECONNRESET');
    const send = vi.fn().mockRejectedValue(failure);

    // Act
    const error: unknown = await run({ refreshToken: 'rt' }, send).catch(
      (e: unknown) => e,
    );

    // Assert
    expect(error).toBeInstanceOf(SessionSendError);
    expect((error as SessionSendError).cause).toBe(failure);
    expect((error as SessionSendError).setCookies).toEqual([
      NEW_COOKIE,
      ROTATED,
    ]);
  });

  it('CP-WEB-AUTH-344: conserva las cookies si el backend rota pero el cuerpo no se puede leer', async () => {
    // Arrange
    fetchMock.mockResolvedValue(
      new Response('cortado', {
        status: 201,
        headers: { 'set-cookie': ROTATED },
      }),
    );

    // Act
    const result = await refreshSession('rt', incoming);

    // Assert
    expect(result).toEqual({ kind: 'unavailable', setCookies: [ROTATED] });
  });
});

describe('refresh: cliente del BFF', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    clearRefreshRegistry();
    resetClientTokenCache();
  });

  it('CP-WEB-M2M-012: con el emisor caído responde 503 sin cerrar la sesión', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('ECONNREFUSED'));

    const { response, setCookies } = await fetchWithSession(
      { path: 'users', refreshToken: 'r1', headers: incoming },
      vi.fn(),
    );

    expect(response.status).toBe(503);
    expect(setCookies).toEqual([]);
  });

  it('CP-WEB-M2M-012: un 401 del token de cliente no se toma como refresh vencido', async () => {
    primeClientTokenCache('m2m-token');
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
      String(input).endsWith('/oauth2/token')
        ? Response.json({ access_token: 'otro', expires_in: 900 })
        : Response.json(
            {
              success: false,
              error: { message: 'Token de cliente inválido o expirado.' },
            },
            { status: 401 },
          ),
    );

    const result = await refreshSession('r1', incoming);

    expect(result).toEqual({
      kind: 'unavailable',
      setCookies: [],
      clientAuth: true,
    });
  });
});

describe('refresh: dispositivo del navegador', () => {
  beforeEach(() => {
    primeClientTokenCache('m2m-token');
    vi.restoreAllMocks();
    clearRefreshRegistry();
  });

  it('CP-WEB-SES-010: reenvía el User-Agent del navegador al renovar', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(refreshOk());

    await refreshSession('r1', new Headers({ 'user-agent': 'Mozilla/5.0 x' }));

    const init = fetchMock.mock.calls[0]?.[1];
    expect(new Headers(init?.headers).get('user-agent')).toBe('Mozilla/5.0 x');
  });
});
