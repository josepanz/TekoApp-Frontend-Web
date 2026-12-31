/**
 * Suite: lectura de la política de privacidad vigente (validación y caché).
 * Casos: CP-WEB-LEG-002..006 (ver test/qa/casos/CP-LEG.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: `env` y logger mockeados; el backend lo simula MSW.
 */
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { primeClientTokenCache } from '@/core/api-client/client-token';
import { server } from '@/test/msw/server';
import { getPrivacyPolicy, resetPrivacyPolicyCache } from './privacy-policy';

vi.mock('@/core/config/env', () => ({
  env: { BACKEND_API_URL: 'http://backend.test/api' },
}));
vi.mock('@/core/logging/logger', () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

const DOCUMENT = {
  documentType: 'PRIVACY_POLICY',
  version: '2.0',
  contentUrl: 'https://example.com/privacidad.pdf',
  publishedAt: '2026-01-15T00:00:00.000Z',
};

function backend(body: unknown, status = 200) {
  const calls: { url: string; authorization: string | null }[] = [];
  server.use(
    http.get(
      'http://backend.test/api/v1/legal/documents/current',
      ({ request }) => {
        calls.push({
          url: request.url,
          authorization: request.headers.get('authorization'),
        });
        return HttpResponse.json({ success: true, data: body }, { status });
      },
    ),
  );
  return calls;
}

describe('getPrivacyPolicy', () => {
  beforeEach(() => {
    primeClientTokenCache('m2m-token');
    resetPrivacyPolicyCache();
    vi.useFakeTimers({ toFake: ['Date'] });
  });
  afterEach(() => vi.useRealTimers());

  it('CP-WEB-LEG-002 pide la política con el token de cliente y la cachea una hora', async () => {
    const calls = backend(DOCUMENT);

    const first = await getPrivacyPolicy();
    vi.advanceTimersByTime(3_599_000);
    await getPrivacyPolicy();

    expect(first).toEqual({
      status: 'found',
      version: '2.0',
      contentUrl: DOCUMENT.contentUrl,
      publishedAt: DOCUMENT.publishedAt,
    });
    expect(calls).toEqual([
      {
        url: 'http://backend.test/api/v1/legal/documents/current?type=PRIVACY_POLICY&country=PY',
        authorization: 'Bearer m2m-token',
      },
    ]);
  });

  it('CP-WEB-LEG-003 informa que no hay documento ante un 404', async () => {
    backend(null, 404);

    await expect(getPrivacyPolicy()).resolves.toEqual({ status: 'missing' });
  });

  it('CP-WEB-LEG-004 informa error si el backend falla', async () => {
    backend(null, 500);

    await expect(getPrivacyPolicy()).resolves.toEqual({ status: 'error' });
  });

  it('CP-WEB-LEG-005 rechaza un enlace que no sea web', async () => {
    backend({ ...DOCUMENT, contentUrl: 'javascript:alert(1)' });

    await expect(getPrivacyPolicy()).resolves.toEqual({ status: 'error' });
  });

  it('CP-WEB-LEG-006 conserva el último documento bueno si falla al renovar', async () => {
    backend(DOCUMENT);
    await getPrivacyPolicy();
    backend(null, 500);
    vi.advanceTimersByTime(3_600_001);

    await expect(getPrivacyPolicy()).resolves.toMatchObject({
      status: 'found',
      version: '2.0',
    });
  });
});
