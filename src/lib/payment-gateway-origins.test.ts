/**
 * Suite: orígenes de la pasarela de pago permitidos por la CSP.
 * Casos: CP-WEB-SEC-335 (ver test/qa/casos/CP-SEC.md)
 * Tipo: unitaria   Prioridad: P1
 */
import { describe, expect, it } from 'vitest';
import {
  gatewayOriginWarnings,
  parseGatewayOrigins,
} from './payment-gateway-origins';

describe('parseGatewayOrigins', () => {
  it('separa por comas, reduce a origen y deduplica, respetando el esquema', () => {
    // Act
    const result = parseGatewayOrigins(
      ' https://checkout.example.test/d/api , http://pasarela.test:8080,https://checkout.example.test,',
    );

    // Assert
    expect(result.origins).toEqual([
      'https://checkout.example.test',
      'http://pasarela.test:8080',
    ]);
    expect(result.invalid).toEqual([]);
  });

  it('descarta lo que no es un origen http(s) concreto', () => {
    // Act
    const result = parseGatewayOrigins(
      'https:,*,https://*,javascript:alert(1),basura,https://a;b',
    );

    // Assert
    expect(result.origins).toEqual([]);
    expect(result.invalid).toHaveLength(6);
  });

  it('sin configuración no devuelve nada', () => {
    expect(parseGatewayOrigins(undefined)).toEqual({
      origins: [],
      invalid: [],
    });
  });
});

describe('gatewayOriginWarnings', () => {
  it('en producción avisa de cada origen http', () => {
    const warnings = gatewayOriginWarnings('http://pasarela.test', true);

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('http://pasarela.test');
    expect(warnings[0]).toContain('contenido mixto');
  });

  it('en producción avisa si no hay ningún origen', () => {
    expect(gatewayOriginWarnings('', true)[0]).toContain(
      'PAYMENT_GATEWAY_ORIGINS',
    );
  });

  it('avisa de las entradas inválidas en cualquier ambiente', () => {
    expect(gatewayOriginWarnings('basura', false)[0]).toContain('basura');
  });

  it('fuera de producción no avisa por http ni por lista vacía', () => {
    expect(gatewayOriginWarnings('http://localhost:3000', false)).toEqual([]);
    expect(gatewayOriginWarnings(undefined, false)).toEqual([]);
  });

  it('con orígenes https en producción no avisa', () => {
    expect(
      gatewayOriginWarnings('https://checkout.example.test', true),
    ).toEqual([]);
  });
});
