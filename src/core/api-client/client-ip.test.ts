/**
 * Suite: headers con la IP del cliente que el BFF envía al backend.
 * Casos: CP-WEB-SEC-333 (ver test/qa/casos/CP-SEC.md)
 * Tipo: unitaria   Prioridad: P1
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { envMock } = vi.hoisted(() => ({
  envMock: { BFF_FORWARD_SECRET: undefined as string | undefined },
}));
vi.mock('@/core/config/env', () => ({ env: envMock }));

import { clientDeviceHeaders, clientIpHeaders } from './client-ip';

describe('clientIpHeaders', () => {
  beforeEach(() => {
    envMock.BFF_FORWARD_SECRET = 'secreto-bff';
  });

  it('usa el primer valor de x-forwarded-for y firma con el secreto del BFF', () => {
    // Arrange
    const incoming = new Headers({
      'x-forwarded-for': ' 203.0.113.7 , 10.0.0.1',
      'x-real-ip': '198.51.100.2',
    });

    // Act
    const headers = clientIpHeaders(incoming);

    // Assert
    expect(headers).toEqual({
      'X-Teko-Client-Ip': '203.0.113.7',
      'X-Teko-Bff-Key': 'secreto-bff',
    });
  });

  it.each([
    ['sin x-forwarded-for', { 'x-real-ip': '2001:db8::1' }],
    [
      'con x-forwarded-for inválido',
      { 'x-forwarded-for': 'basura', 'x-real-ip': '2001:db8::1' },
    ],
  ])('cae a x-real-ip %s', (_caso, init) => {
    // Act
    const headers = clientIpHeaders(new Headers(init));

    // Assert
    expect(headers).toMatchObject({ 'X-Teko-Client-Ip': '2001:db8::1' });
  });

  it('no envía ningún header si la IP es inválida o no viene', () => {
    // Act & Assert
    expect(
      clientIpHeaders(new Headers({ 'x-forwarded-for': '999.1.1.1' })),
    ).toEqual({});
    expect(clientIpHeaders(new Headers())).toEqual({});
  });

  it('no envía ningún header si el secreto no está configurado', () => {
    // Arrange
    envMock.BFF_FORWARD_SECRET = undefined;

    // Act
    const headers = clientIpHeaders(
      new Headers({ 'x-forwarded-for': '203.0.113.7' }),
    );

    // Assert
    expect(headers).toEqual({});
  });

  it('ignora los X-Teko-* que mande el navegador', () => {
    // Arrange
    const incoming = new Headers({
      'x-teko-client-ip': '1.2.3.4',
      'x-teko-bff-key': 'inventado',
    });

    // Act & Assert
    expect(clientIpHeaders(incoming)).toEqual({});
  });
});

describe('clientDeviceHeaders', () => {
  beforeEach(() => {
    envMock.BFF_FORWARD_SECRET = undefined;
  });

  it('CP-WEB-SES-011: reenvía el User-Agent aunque no haya secreto para la IP', () => {
    expect(
      clientDeviceHeaders(new Headers({ 'user-agent': 'Mozilla/5.0 x' })),
    ).toEqual({ 'User-Agent': 'Mozilla/5.0 x' });
    expect(clientDeviceHeaders(new Headers())).toEqual({});
  });
});
