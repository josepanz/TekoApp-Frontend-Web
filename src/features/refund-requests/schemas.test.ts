/**
 * Suite: validación de la solicitud y de la decisión de reembolso.
 * Casos: CP-WEB-PAY-500..501 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P1
 */
import { describe, expect, it } from 'vitest';
import { buildRefundRequestSchema, decisionSchema } from './schemas';

describe('schemas de reembolso', () => {
  it('CP-WEB-PAY-500: el motivo de la decisión exige entre 10 y 1000 caracteres sin espacios sobrantes', () => {
    expect(
      decisionSchema.safeParse({ decisionReason: '  corto   ' }).success,
    ).toBe(false);
    expect(
      decisionSchema.safeParse({ decisionReason: 'x'.repeat(1001) }).success,
    ).toBe(false);
    expect(
      decisionSchema.parse({ decisionReason: '  Motivo suficiente  ' }),
    ).toEqual({
      decisionReason: 'Motivo suficiente',
    });
  });

  it('CP-WEB-PAY-501: el monto es opcional y nunca supera lo reembolsable', () => {
    const schema = buildRefundRequestSchema(1000);
    const reason = 'El trabajo no se hizo';
    expect(schema.safeParse({ reason }).success).toBe(true);
    expect(schema.safeParse({ reason, amount: 1000 }).success).toBe(true);
    expect(schema.safeParse({ reason, amount: 1001 }).success).toBe(false);
    expect(schema.safeParse({ reason, amount: 0 }).success).toBe(false);
    expect(schema.safeParse({ reason: 'corto' }).success).toBe(false);
  });
});
