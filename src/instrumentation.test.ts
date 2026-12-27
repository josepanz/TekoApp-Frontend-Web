/**
 * Suite: avisos de configuración al arrancar el servidor.
 * Casos: CP-WEB-SEC-335 (ver test/qa/casos/CP-SEC.md)
 * Tipo: unitaria   Prioridad: P2
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { warnMock } = vi.hoisted(() => ({ warnMock: vi.fn() }));
vi.mock('@/core/logging/logger', () => ({
  logger: { warn: warnMock, info: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

import { register } from './instrumentation';

describe('register', () => {
  beforeEach(() => warnMock.mockClear());
  afterEach(() => vi.unstubAllEnvs());

  it('advierte en producción si un origen de la pasarela es http', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'nodejs');
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('PAYMENT_GATEWAY_ORIGINS', 'http://pasarela.test');

    await register();

    expect(warnMock).toHaveBeenCalledTimes(1);
    expect(warnMock.mock.calls[0]?.[0]).toContain('http://pasarela.test');
  });

  it('fuera del runtime nodejs no hace nada', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'edge');
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('PAYMENT_GATEWAY_ORIGINS', '');

    await register();

    expect(warnMock).not.toHaveBeenCalled();
  });
});
