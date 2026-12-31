/**
 * Suite: token `client_credentials` de guardian con el que el BFF se identifica ante el backend.
 * Casos: CP-WEB-M2M-001..008 (ver test/qa/casos/CP-M2M.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: `fetch` global, `env` y `logger` mockeados; sin guardian ni backend reales.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const logger = vi.hoisted(() => ({
  error: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  debug: vi.fn(),
}));
vi.mock('@/core/logging/logger', () => ({ logger }));
vi.mock('@/core/config/env', () => ({
  env: {
    GUARDIAN_ISSUER: 'http://guardian.test/',
    GUARDIAN_CLIENT_ID: 'tekoapp-web',
    GUARDIAN_CLIENT_SECRET: 's3cret',
  },
}));

import {
  ClientTokenError,
  fetchAsClient,
  getClientToken,
  resetClientTokenCache,
  userClientHeaders,
} from './client-token';

const TOKEN_URL = 'http://guardian.test/oauth2/token';
const BACKEND_URL = 'http://backend.test/api/v1/auth/login';

const issued = (token: string, expiresIn: number | undefined = 900) =>
  Response.json({ access_token: token, expires_in: expiresIn });

const rejected = (status: number, message: string) =>
  Response.json(
    { success: false, error: { code: status, message } },
    { status },
  );

/** `fetch` falso: cada URL consume su propia cola de respuestas (la última se repite). */
function mockFetch(
  tokens: (() => Response)[],
  backend: (() => Response)[] = [() => new Response('{}')],
) {
  const next = (queue: (() => Response)[]) =>
    (queue.length > 1 ? queue.shift()! : queue[0]!)();
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input) =>
      next(String(input) === TOKEN_URL ? tokens : backend),
    );
}

const callsTo = (mock: ReturnType<typeof mockFetch>, url: string) =>
  mock.mock.calls.filter(([input]) => String(input) === url);

describe('getClientToken', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    Object.values(logger).forEach((mock) => mock.mockClear());
    resetClientTokenCache();
  });
  afterEach(() => vi.useRealTimers());

  it('CP-WEB-M2M-001: pide el token con Basic, grant client_credentials, scope y audiencia', async () => {
    const fetchMock = mockFetch([() => issued('t1')]);

    await expect(getClientToken()).resolves.toBe('t1');

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(TOKEN_URL);
    expect(init.method).toBe('POST');
    const headers = new Headers(init.headers);
    expect(headers.get('authorization')).toBe(
      `Basic ${Buffer.from('tekoapp-web:s3cret').toString('base64')}`,
    );
    expect(headers.get('content-type')).toBe(
      'application/x-www-form-urlencoded',
    );
    expect(Object.fromEntries(new URLSearchParams(String(init.body)))).toEqual({
      grant_type: 'client_credentials',
      scope: 'tekoapp:auth.public tekoapp:ip.forward',
      audience: 'urn:tekoapp:api',
    });
  });

  it.each([
    ['con expires_in', 900, 900],
    ['sin expires_in (TTL mínimo)', undefined, 300],
  ])(
    'CP-WEB-M2M-002: %s lo cachea hasta 30 s antes de vencer',
    async (_caso, expiresIn, ttl) => {
      vi.useFakeTimers({ toFake: ['Date'] });
      const fetchMock = mockFetch([
        () => Response.json({ access_token: 't1', expires_in: expiresIn }),
        () => issued('t2'),
      ]);
      await getClientToken();

      vi.advanceTimersByTime((ttl - 31) * 1000);
      await expect(getClientToken()).resolves.toBe('t1');
      vi.advanceTimersByTime(2000);
      await expect(getClientToken()).resolves.toBe('t2');

      expect(fetchMock).toHaveBeenCalledTimes(2);
    },
  );

  it('CP-WEB-M2M-003: los pedidos concurrentes comparten una sola llamada', async () => {
    const fetchMock = mockFetch([() => issued('t1')]);

    const tokens = await Promise.all([
      getClientToken(),
      getClientToken(),
      getClientToken(),
    ]);

    expect(tokens).toEqual(['t1', 't1', 't1']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['HTTP 500', () => new Response('boom', { status: 500 })],
    ['401 invalid_client', () => new Response('{}', { status: 401 })],
    ['cuerpo sin token', () => Response.json({})],
    ['cuerpo ilegible', () => new Response('no-json')],
  ])(
    'CP-WEB-M2M-004: %s lanza ClientTokenError y no queda cacheado',
    async (_caso, response) => {
      mockFetch([response, () => issued('t2')]);

      await expect(getClientToken()).rejects.toBeInstanceOf(ClientTokenError);
      await expect(getClientToken()).resolves.toBe('t2');
    },
  );

  it('CP-WEB-M2M-004: un fallo de red también es ClientTokenError y no loguea el secreto', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(getClientToken()).rejects.toBeInstanceOf(ClientTokenError);

    expect(JSON.stringify(logger.error.mock.calls)).not.toContain('s3cret');
  });
});

describe('fetchAsClient', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    resetClientTokenCache();
  });

  const authorizations = (mock: ReturnType<typeof mockFetch>) =>
    callsTo(mock, BACKEND_URL).map(([, init]) =>
      new Headers(init?.headers).get('authorization'),
    );

  it('CP-WEB-M2M-005: ante un token rechazado lo renueva y reintenta una vez con el mismo body', async () => {
    const fetchMock = mockFetch(
      [() => issued('viejo'), () => issued('nuevo')],
      [
        () => rejected(401, 'Token de cliente inválido o expirado.'),
        () => new Response('ok'),
      ],
    );

    const response = await fetchAsClient(BACKEND_URL, {
      method: 'POST',
      body: 'datos',
    });

    expect(await response.text()).toBe('ok');
    expect(authorizations(fetchMock)).toEqual(['Bearer viejo', 'Bearer nuevo']);
    expect(callsTo(fetchMock, BACKEND_URL).map(([, i]) => i?.body)).toEqual([
      'datos',
      'datos',
    ]);
  });

  it.each([
    [401, 'Invalid or expired client token.', 2],
    [403, 'La aplicación cliente no tiene permiso para esta operación.', 1],
  ])(
    'CP-WEB-M2M-006: un %s persistente del cliente lanza ClientTokenError',
    async (status, message, calls) => {
      const fetchMock = mockFetch(
        [() => issued('t1')],
        [() => rejected(status, message)],
      );

      await expect(fetchAsClient(BACKEND_URL, {})).rejects.toBeInstanceOf(
        ClientTokenError,
      );

      expect(callsTo(fetchMock, BACKEND_URL)).toHaveLength(calls);
    },
  );

  it('CP-WEB-M2M-007: un 401 del usuario (credenciales) no se reintenta ni descarta el token', async () => {
    const fetchMock = mockFetch(
      [() => issued('t1')],
      [() => rejected(401, 'Credenciales inválidas')],
    );

    const response = await fetchAsClient(BACKEND_URL, { method: 'POST' });

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { message: 'Credenciales inválidas' },
    });
    expect(callsTo(fetchMock, BACKEND_URL)).toHaveLength(1);
    await fetchAsClient(BACKEND_URL, {});
    expect(callsTo(fetchMock, TOKEN_URL)).toHaveLength(1);
  });
});

describe('userClientHeaders', () => {
  const incoming = new Headers({ 'x-forwarded-for': '203.0.113.7' });

  beforeEach(() => {
    vi.restoreAllMocks();
    resetClientTokenCache();
  });
  afterEach(() => vi.useRealTimers());

  it('CP-WEB-M2M-008: manda la IP con el token en X-Teko-Client-Token, sin Authorization', async () => {
    mockFetch([() => issued('t1')]);

    await expect(userClientHeaders(incoming)).resolves.toEqual({
      'X-Teko-Client-Ip': '203.0.113.7',
      'X-Teko-Client-Token': 't1',
    });
  });

  it('sin IP válida no pide token', async () => {
    const fetchMock = mockFetch([() => issued('t1')]);

    await expect(userClientHeaders(new Headers())).resolves.toEqual({});
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('con el emisor caído sigue sin IP y no vuelve a esperarlo durante 10 s', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const fetchMock = mockFetch([
      () => new Response('', { status: 503 }),
      () => issued('t1'),
    ]);

    await expect(userClientHeaders(incoming)).resolves.toEqual({});
    await expect(userClientHeaders(incoming)).resolves.toEqual({});
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(10_001);
    await expect(userClientHeaders(incoming)).resolves.toHaveProperty(
      'X-Teko-Client-Token',
      't1',
    );
  });
});
