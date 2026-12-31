/**
 * Suite: esquema de variables de entorno del servidor.
 * Casos: CP-WEB-M2M-009 (ver test/qa/casos/CP-M2M.md)
 * Tipo: unitaria   Prioridad: P1
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

const VALID = {
  BACKEND_API_URL: 'http://backend.test/api',
  BACKEND_JWT_PUBLIC_KEY: 'clave',
  BACKEND_SOCKET_URL: 'http://backend.test',
  GUARDIAN_ISSUER: 'http://guardian.test',
  GUARDIAN_CLIENT_ID: 'tekoapp-web',
  GUARDIAN_CLIENT_SECRET: 's3cret',
};

async function loadEnv(overrides: Partial<typeof VALID> = {}) {
  vi.resetModules();
  for (const [name, value] of Object.entries({ ...VALID, ...overrides })) {
    vi.stubEnv(name, value);
  }
  return (await import('./env')).env;
}

describe('env del cliente de guardian', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('toma los valores configurados', async () => {
    const env = await loadEnv();

    expect(env.GUARDIAN_ISSUER).toBe('http://guardian.test');
    expect(env.GUARDIAN_CLIENT_ID).toBe('tekoapp-web');
    expect(env.GUARDIAN_CLIENT_SECRET).toBe('s3cret');
  });

  it.each([
    'GUARDIAN_ISSUER',
    'GUARDIAN_CLIENT_ID',
    'GUARDIAN_CLIENT_SECRET',
  ] as const)('exige %s', async (name) => {
    // Al resolver la promesa se lee `env.then`, que dispara la validación perezosa.
    await expect(loadEnv({ [name]: '' })).rejects.toThrow(name);
  });
});
