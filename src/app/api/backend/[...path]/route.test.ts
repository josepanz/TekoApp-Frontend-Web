/**
 * Suite: ruta del proxy genérico del BFF.
 * Casos: CP-WEB-SEC-334 (ver test/qa/casos/CP-SEC.md)
 * Tipo: unitaria   Prioridad: P1
 */
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { proxyMock } = vi.hoisted(() => ({ proxyMock: vi.fn() }));
vi.mock('@/core/api-client/backend-proxy', () => ({
  proxyToBackend: proxyMock,
}));

import { GET, POST } from './route';

const request = new NextRequest('http://localhost:3000/api/backend/x');
const context = (path: string[]) => ({ params: Promise.resolve({ path }) });

describe('/api/backend/[...path]', () => {
  beforeEach(() => {
    proxyMock.mockReset();
    proxyMock.mockResolvedValue(new Response(null, { status: 204 }));
  });

  it('reenvía una ruta normal uniendo los segmentos', async () => {
    // Act
    await GET(request, context(['users', '1']));

    // Assert
    expect(proxyMock).toHaveBeenCalledWith(request, 'users/1');
  });

  it.each([
    [['users', '..', 'admin']],
    [['.']],
    [['users', '']],
    [['a/b']],
    [['a\\b']],
    [['%2e%2e']],
    [['a%2fb']],
  ])('responde 400 sin llamar al backend ante %j', async (path) => {
    // Act
    const response = await POST(request, context(path));

    // Assert
    expect(response.status).toBe(400);
    expect(proxyMock).not.toHaveBeenCalled();
  });
});
