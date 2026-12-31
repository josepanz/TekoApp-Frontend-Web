/**
 * Suite: headers con la IP y el dispositivo del cliente que el BFF envía al backend.
 * Casos: CP-WEB-SEC-333 (ver test/qa/casos/CP-SEC.md)
 * Tipo: unitaria   Prioridad: P1
 */
import { describe, expect, it } from 'vitest';
import { clientDeviceHeaders, clientIpHeaders } from './client-ip';

describe('clientIpHeaders', () => {
  it('usa el primer valor de x-forwarded-for', () => {
    // Arrange
    const incoming = new Headers({
      'x-forwarded-for': ' 203.0.113.7 , 10.0.0.1',
      'x-real-ip': '198.51.100.2',
    });

    // Act
    const headers = clientIpHeaders(incoming);

    // Assert
    expect(headers).toEqual({ 'X-Teko-Client-Ip': '203.0.113.7' });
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
    expect(headers).toEqual({ 'X-Teko-Client-Ip': '2001:db8::1' });
  });

  it('no envía ningún header si la IP es inválida o no viene', () => {
    // Act & Assert
    expect(
      clientIpHeaders(new Headers({ 'x-forwarded-for': '999.1.1.1' })),
    ).toEqual({});
    expect(clientIpHeaders(new Headers())).toEqual({});
  });

  it('ignora los X-Teko-* que mande el navegador', () => {
    // Arrange
    const incoming = new Headers({
      'x-teko-client-ip': '1.2.3.4',
      'x-teko-client-token': 'inventado',
    });

    // Act & Assert
    expect(clientIpHeaders(incoming)).toEqual({});
  });
});

describe('clientDeviceHeaders', () => {
  it('CP-WEB-SES-011: reenvía el User-Agent aunque no haya una IP válida', () => {
    expect(
      clientDeviceHeaders(new Headers({ 'user-agent': 'Mozilla/5.0 x' })),
    ).toEqual({ 'User-Agent': 'Mozilla/5.0 x' });
    expect(clientDeviceHeaders(new Headers())).toEqual({});
  });
});
