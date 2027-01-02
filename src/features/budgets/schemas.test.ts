/**
 * Suite: Reglas y estimados de selección de ítems del presupuesto (H-06).
 * Casos: CP-WEB-BUD-322 (ver test/qa/casos/CP-BUD.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: ninguna (funciones puras).
 * Trazabilidad: matriz S2 H-06; el total definitivo lo calcula el backend.
 */
import { describe, expect, it } from 'vitest';
import {
  budgetOptionSchema,
  choicesToReferenceIds,
  estimateSelectionTotal,
  initialChoices,
  optionRange,
} from './schemas';

const item = (
  selectionType: 'REQUIRED' | 'OPTIONAL' | 'ALTERNATIVE',
  unitPrice: number,
  alternativeGroup?: string,
) => ({
  itemType: 'LABOR' as const,
  description: 'x',
  quantity: 1,
  unitPrice,
  selectionType,
  alternativeGroup,
});

describe('schemas de presupuesto con ítems a elección', () => {
  it('rechaza una alternativa sin grupo, un grupo de un solo ítem y una opción solo con opcionales', () => {
    // Arrange
    const sinGrupo = { label: 'A', lineItems: [item('ALTERNATIVE', 10)] };
    const grupoSolo = {
      label: 'B',
      lineItems: [item('REQUIRED', 10), item('ALTERNATIVE', 10, 'r')],
    };
    const soloOpcionales = { label: 'C', lineItems: [item('OPTIONAL', 10)] };

    // Act
    const results = [sinGrupo, grupoSolo, soloOpcionales].map((o) =>
      budgetOptionSchema.safeParse(o),
    );

    // Assert
    const messages = results.map((r) =>
      r.success ? [] : r.error.issues.map((i) => i.message),
    );
    expect(messages[0]).toContain('groupRequired');
    expect(messages[1]).toContain('groupTooSmall');
    expect(messages[2]).toContain('onlyOptional');
  });

  it('calcula el rango del presupuesto armado', () => {
    // Arrange
    const lineItems = [
      item('REQUIRED', 100),
      item('ALTERNATIVE', 20, 'r'),
      item('ALTERNATIVE', 80, 'r'),
      item('OPTIONAL', 30),
    ];

    // Act
    const range = optionRange({ lineItems });

    // Assert
    expect(range).toEqual({ min: 120, max: 210 });
  });

  it('estima el total con la primera alternativa por defecto y suma los opcionales elegidos', () => {
    // Arrange
    const lines = [
      { referenceId: 'b', selectionType: 'REQUIRED' as const, subtotal: 100 },
      {
        referenceId: 'e',
        selectionType: 'ALTERNATIVE' as const,
        alternativeGroup: 'r',
        subtotal: 20,
      },
      {
        referenceId: 'p',
        selectionType: 'ALTERNATIVE' as const,
        alternativeGroup: 'r',
        subtotal: 80,
      },
      { referenceId: 'o', selectionType: 'OPTIONAL' as const, subtotal: 30 },
    ];

    // Act
    const choices = initialChoices(lines);
    const withOptional = { ...choices, optional: ['o'] };

    // Assert
    expect(choicesToReferenceIds(choices)).toEqual(['e']);
    expect(estimateSelectionTotal(lines, choicesToReferenceIds(choices))).toBe(
      120,
    );
    expect(
      estimateSelectionTotal(lines, choicesToReferenceIds(withOptional)),
    ).toBe(150);
  });
});
