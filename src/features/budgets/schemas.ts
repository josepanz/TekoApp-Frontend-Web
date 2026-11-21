import { z } from 'zod';

// Espeja ReplaceBudgetOptionsRequestDTO (types.generated.ts): al menos 1 opción con al menos 1
// renglón; label <= 100; quantity/unitPrice no negativos. El subtotal y el total se recalculan
// siempre en el servidor; acá solo se muestran como vista previa. Los mensajes son CLAVES de
// i18n (`budgets.builder.errors.*`), las resuelve el componente.
export const lineItemSchema = z.object({
  itemType: z.enum(['MATERIAL', 'LABOR', 'OTHER']),
  catalogItemReferenceId: z.string().optional(),
  description: z.string().trim().min(1, 'required').max(200),
  quantity: z.number({ error: 'required' }).positive('positive'),
  unitPrice: z.number({ error: 'required' }).min(0, 'positive'),
});

export const budgetOptionSchema = z.object({
  label: z.string().trim().min(1, 'required').max(100),
  description: z.string().max(500).optional(),
  estimatedHours: z.number({ error: 'positive' }).min(0, 'positive').optional(),
  lineItems: z.array(lineItemSchema).min(1, 'lineItems'),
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
