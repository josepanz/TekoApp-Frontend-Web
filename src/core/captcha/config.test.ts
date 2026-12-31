/**
 * Suite: carga de `GET /v1/auth/captcha-config` (validación, caché y degradación).
 * Casos: CP-WEB-CAP-010..017 (ver test/qa/casos/CP-CAP.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: `env` y logger mockeados; el backend lo simula MSW.
 */
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { logger } from '@/core/logging/logger';
import { getCaptchaConfig, resetCaptchaConfigCache } from './config';
import { primeClientTokenCache } from '@/core/api-client/client-token';

vi.mock('@/core/config/env', () => ({
  env: {
    BACKEND_API_URL: 'http://backend.test/api',
  },
}));
vi.mock('@/core/logging/logger', () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

const URL_CONFIG = 'http://backend.test/api/v1/auth/captcha-config';

const ACTIVE = {
  mode: 'enforce',
  siteKey: 'gck_publica',
  issuer: 'https://guardian.example.test/auth',
  actions: { login: 'login', register: 'alta', reset: 'reset', email: 'x y' },
};

function backend(body: unknown, status = 200) {
  const calls: (string | null)[] = [];
  server.use(
    http.get(URL_CONFIG, ({ request }) => {
      calls.push(request.headers.get('authorization'));
      return HttpResponse.json({ success: true, data: body }, { status });
    }),
  );
  return calls;
}

describe('getCaptchaConfig', () => {
  beforeEach(() => {
    primeClientTokenCache('m2m-token');
    resetCaptchaConfigCache();
    vi.stubEnv('CAPTCHA_FRAME_ORIGIN', 'https://guardian.example.test');
    vi.useFakeTimers({ toFake: ['Date'] });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('CP-WEB-CAP-010 lee el envelope, se queda con el origen del issuer y sanea las acciones', async () => {
    // Arrange
    const calls = backend(ACTIVE);

    // Act
    const config = await getCaptchaConfig();

    // Assert
    expect(config).toEqual({
      mode: 'enforce',
      siteKey: 'gck_publica',
      issuer: 'https://guardian.example.test',
      actions: {
        login: 'login',
        register: 'alta',
        reset: 'reset',
        email: 'email',
        payment: 'payment',
        service_create: 'service_create',
      },
      actionModes: { payment: 'off', service_create: 'off' },
    });
    expect(calls[0]).toBe('Bearer m2m-token');
  });

  it('CP-WEB-CAP-068 queda activo si solo una acción con sesión exige captcha', async () => {
    // Arrange
    backend({
      ...ACTIVE,
      mode: 'off',
      actionModes: { payment: 'enforce', service_create: 'off' },
    });

    // Act & Assert
    await expect(getCaptchaConfig()).resolves.toMatchObject({
      mode: 'off',
      actionModes: { payment: 'enforce', service_create: 'off' },
      siteKey: 'gck_publica',
    });
  });

  it.each([
    ['mode off', { mode: 'off', siteKey: null, issuer: null }],
    ['sin siteKey', { ...ACTIVE, siteKey: null }],
    ['issuer de otro origen', { ...ACTIVE, issuer: 'https://evil.test' }],
    ['issuer ilegible', { ...ACTIVE, issuer: 'nada' }],
    ['modo desconocido', { ...ACTIVE, mode: 'otro' }],
  ])('CP-WEB-CAP-011 queda apagado con %s', async (_name, body) => {
    // Arrange
    backend(body);

    // Act & Assert
    await expect(getCaptchaConfig()).resolves.toEqual({ mode: 'off' });
  });

  it('CP-WEB-CAP-012 admite http en loopback (desarrollo y e2e)', async () => {
    // Arrange
    vi.stubEnv('CAPTCHA_FRAME_ORIGIN', 'http://localhost:4000');
    backend({ ...ACTIVE, mode: 'shadow', issuer: 'http://localhost:4000' });

    // Act & Assert
    await expect(getCaptchaConfig()).resolves.toMatchObject({
      mode: 'shadow',
      issuer: 'http://localhost:4000',
    });
  });

  it.each(['', 'https://otro.example.test'])(
    'CP-WEB-CAP-017 con CAPTCHA_FRAME_ORIGIN=%j no muestra el widget y avisa',
    async (frameOrigin) => {
      // Arrange
      vi.stubEnv('CAPTCHA_FRAME_ORIGIN', frameOrigin);
      backend(ACTIVE);

      // Act
      const config = await getCaptchaConfig();

      // Assert
      expect(config).toEqual({ mode: 'off' });
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining('CAPTCHA_FRAME_ORIGIN'),
        expect.objectContaining({ issuer: 'https://guardian.example.test' }),
      );
    },
  );

  it('CP-WEB-CAP-013 cachea y vuelve a consultar al vencer el TTL', async () => {
    // Arrange
    const calls = backend(ACTIVE);

    // Act
    await Promise.all([getCaptchaConfig(), getCaptchaConfig()]);
    await getCaptchaConfig();
    vi.advanceTimersByTime(30_001);
    await getCaptchaConfig();

    // Assert
    expect(calls).toHaveLength(2);
  });

  it('CP-WEB-CAP-014 sin endpoint (404) o caído queda apagado', async () => {
    // Arrange
    server.use(http.get(URL_CONFIG, () => HttpResponse.error()));

    // Act & Assert
    await expect(getCaptchaConfig()).resolves.toEqual({ mode: 'off' });
  });

  it('CP-WEB-CAP-015 ante un fallo conserva el último valor bueno y reintenta pronto', async () => {
    // Arrange
    backend(ACTIVE);
    await getCaptchaConfig();
    const failures = backend({}, 500);
    vi.advanceTimersByTime(30_001);

    // Act
    const stale = await getCaptchaConfig();
    vi.advanceTimersByTime(5_001);
    await getCaptchaConfig();

    // Assert
    expect(stale.mode).toBe('enforce');
    expect(failures).toHaveLength(2);
  });

  it('CP-WEB-CAP-016 CAPTCHA_CONFIG_TTL_MS=0 desactiva la caché', async () => {
    // Arrange
    vi.stubEnv('CAPTCHA_CONFIG_TTL_MS', '0');
    const calls = backend(ACTIVE);

    // Act
    await getCaptchaConfig();
    await getCaptchaConfig();

    // Assert
    expect(calls).toHaveLength(2);
  });
});
