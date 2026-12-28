/**
 * Suite: esquema de variables de entorno del servidor.
 * Casos: CP-WEB-SEC-333 (ver test/qa/casos/CP-SEC.md)
 * Tipo: unitaria   Prioridad: P2
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadEnv(secret: string | undefined) {
  vi.resetModules();
  vi.stubEnv('BACKEND_API_URL', 'http://backend.test/api');
  vi.stubEnv('BACKEND_CLIENT_ID', 'tekoapp-web');
  vi.stubEnv('BACKEND_CLIENT_SECRET', 's3cret');
  vi.stubEnv('BACKEND_JWT_PUBLIC_KEY', 'clave');
  vi.stubEnv('BACKEND_SOCKET_URL', 'http://backend.test');
  vi.stubEnv('BFF_FORWARD_SECRET', secret);
  return (await import('./env')).env;
}

describe('env.BFF_FORWARD_SECRET', () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each([undefined, ''])(
    'es opcional: con %j queda sin definir',
    async (secret) => {
      const env = await loadEnv(secret);

      expect(env.BFF_FORWARD_SECRET).toBeUndefined();
    },
  );

  it('toma el valor configurado', async () => {
    const env = await loadEnv('secreto-bff');

    expect(env.BFF_FORWARD_SECRET).toBe('secreto-bff');
  });
});
