import { z } from 'zod';

// Espeja ReplaceBudgetOptionsRequestDTO (types.generated.ts): al menos 1 opción con al menos 1
// renglón; label <= 100; quantity/unitPrice no negativos. El subtotal y el total se recalculan
// siempre en el servidor; acá solo se muestran como vista previa. Los mensajes son CLAVES de
// i18n (`budgets.builder.errors.*`), las resuelve el componente.
export const SELECTION_TYPES = ['REQUIRED', 'OPTIONAL', 'ALTERNATIVE'] as const;
export type SelectionType = (typeof SELECTION_TYPES)[number];

export const lineItemSchema = z.object({
  itemType: z.enum(['MATERIAL', 'LABOR', 'OTHER']),
  catalogItemReferenceId: z.string().optional(),
  description: z.string().trim().min(1, 'required').max(200),
  quantity: z.number({ error: 'required' }).positive('positive'),
  unitPrice: z.number({ error: 'required' }).min(0, 'positive'),
  // H-06: obligatorio / opcional (el cliente decide) / alternativa de un grupo (elige una).
  selectionType: z.enum(SELECTION_TYPES),
  alternativeGroup: z.string().trim().max(50).optional(),
});

// Mismas reglas que valida el backend al guardar: cada alternativa tiene grupo, cada grupo al
// menos dos ítems y la opción al menos un ítem no opcional.
export const budgetOptionSchema = z
  .object({
    label: z.string().trim().min(1, 'required').max(100),
    description: z.string().max(500).optional(),
    estimatedHours: z
      .number({ error: 'positive' })
      .min(0, 'positive')
      .optional(),
    lineItems: z.array(lineItemSchema).min(1, 'lineItems'),
  })
  .superRefine((option, ctx) => {
    const groupSizes = new Map<string, number>();
    option.lineItems.forEach((item, index) => {
      if (item.selectionType !== 'ALTERNATIVE') return;
      const group = item.alternativeGroup?.trim();
      if (!group) {
        ctx.addIssue({
          code: 'custom',
          message: 'groupRequired',
          path: ['lineItems', index, 'alternativeGroup'],
        });
        return;
      }
      groupSizes.set(group, (groupSizes.get(group) ?? 0) + 1);
    });
    option.lineItems.forEach((item, index) => {
      const group = item.alternativeGroup?.trim();
      if (
        item.selectionType === 'ALTERNATIVE' &&
        group &&
        (groupSizes.get(group) ?? 0) < 2
      ) {
        ctx.addIssue({
          code: 'custom',
          message: 'groupTooSmall',
          path: ['lineItems', index, 'alternativeGroup'],
        });
      }
    });
    if (option.lineItems.every((item) => item.selectionType === 'OPTIONAL')) {
      ctx.addIssue({
        code: 'custom',
        message: 'onlyOptional',
        path: ['lineItems'],
      });
    }
  });

export const budgetFormSchema = z.object({
  options: z.array(budgetOptionSchema).min(1, 'options'),
});

export type BudgetFormValues = z.infer<typeof budgetFormSchema>;
export type BudgetOptionFormValues = z.infer<typeof budgetOptionSchema>;
export type LineItemFormValues = z.infer<typeof lineItemSchema>;

export const offerFormSchema = z.object({
  proposedPrice: z.number({ error: 'positive' }).min(0, 'positive').optional(),
  message: z.string().max(500).optional(),
});
export type OfferFormValues = z.infer<typeof offerFormSchema>;

export function lineSubtotal(item: {
  quantity?: number;
  unitPrice?: number;
}): number {
  const q = Number.isFinite(item.quantity) ? (item.quantity as number) : 0;
  const p = Number.isFinite(item.unitPrice) ? (item.unitPrice as number) : 0;
  return q * p;
}

export function optionTotal(option: {
  lineItems?: { quantity?: number; unitPrice?: number }[];
}): number {
  return (option.lineItems ?? []).reduce(
    (acc, item) => acc + lineSubtotal(item),
    0,
  );
}

// ─── Selección de ítems (H-06) ───────────────────────────────────────────────────────────────
// Estas funciones solo calculan un ESTIMADO para la pantalla: el total definitivo lo devuelve el
// backend al aceptar.

export interface SelectableLine {
  referenceId: string;
  selectionType: SelectionType;
  alternativeGroup?: string | null;
  subtotal: number;
}

export interface LineGroups<T extends SelectableLine> {
  required: T[];
  optional: T[];
  alternatives: { group: string; items: T[] }[];
}

export function groupLines<T extends SelectableLine>(
  lines: T[],
): LineGroups<T> {
  const alternatives = new Map<string, T[]>();
  const required: T[] = [];
  const optional: T[] = [];
  for (const line of lines) {
    if (line.selectionType === 'OPTIONAL') optional.push(line);
    else if (line.selectionType === 'ALTERNATIVE') {
      const group = line.alternativeGroup ?? '';
      alternatives.set(group, [...(alternatives.get(group) ?? []), line]);
    } else required.push(line);
  }
  return {
    required,
    optional,
    alternatives: [...alternatives].map(([group, items]) => ({ group, items })),
  };
}

export function hasChoices(lines: SelectableLine[]): boolean {
  return lines.some((line) => line.selectionType !== 'REQUIRED');
}

/** Selección inicial: la primera alternativa de cada grupo, sin opcionales. */
export function initialChoices(lines: SelectableLine[]): {
  optional: string[];
  alternatives: Record<string, string>;
} {
  const alternatives: Record<string, string> = {};
  for (const { group, items } of groupLines(lines).alternatives) {
    if (items[0]) alternatives[group] = items[0].referenceId;
  }
  return { optional: [], alternatives };
}

export function choicesToReferenceIds(choices: {
  optional: string[];
  alternatives: Record<string, string>;
}): string[] {
  return [...choices.optional, ...Object.values(choices.alternatives)];
}

export function estimateSelectionTotal(
  lines: SelectableLine[],
  selectedReferenceIds: string[],
): number {
  const chosen = new Set(selectedReferenceIds);
  return lines
    .filter(
      (line) =>
        line.selectionType === 'REQUIRED' || chosen.has(line.referenceId),
    )
    .reduce((acc, line) => acc + line.subtotal, 0);
}

/** Rango del presupuesto armado (vista previa del profesional). */
export function optionRange(option: {
  lineItems?: {
    quantity?: number;
    unitPrice?: number;
    selectionType?: SelectionType;
    alternativeGroup?: string;
  }[];
}): { min: number; max: number } {
  let min = 0;
  let max = 0;
  const groups = new Map<string, number[]>();
  for (const item of option.lineItems ?? []) {
    const subtotal = lineSubtotal(item);
    if (item.selectionType === 'OPTIONAL') max += subtotal;
    else if (item.selectionType === 'ALTERNATIVE') {
      const group = item.alternativeGroup?.trim() ?? '';
      groups.set(group, [...(groups.get(group) ?? []), subtotal]);
    } else {
      min += subtotal;
      max += subtotal;
    }
  }
  for (const values of groups.values()) {
    min += Math.min(...values);
    max += Math.max(...values);
  }
  return { min, max };
}
