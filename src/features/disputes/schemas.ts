import { z } from 'zod';

export const DISPUTE_REASONS = [
  'SERVICE_NOT_PROVIDED',
  'POOR_SERVICE_QUALITY',
  'OVERCHARGE',
  'DUPLICATE_PAYMENT',
  'FRAUD',
  'OTHER',
] as const;

export const DISPUTE_RESOLUTIONS = [
  'FULL_REFUND',
  'PARTIAL_REFUND',
  'NO_REFUND',
  'OTHER_REMEDY',
] as const;

// Mensajes = claves de `disputes.errors.*`. Espeja CreateDisputeRequestDTO (descripción 10..2000).
export const openDisputeSchema = z.object({
  reason: z.enum(DISPUTE_REASONS),
  description: z
    .string()
    .trim()
    .min(10, 'descriptionShort')
    .max(2000, 'descriptionLong'),
});
export type OpenDisputeFormValues = z.infer<typeof openDisputeSchema>;

// Espeja ResolveDisputeRequestDTO: notas >= 5 y, con reembolso, un monto > 0 (no mayor al cobrado).
export function buildResolveDisputeSchema(maxRefund: number) {
  return z
    .object({
      resolution: z.enum(DISPUTE_RESOLUTIONS),
      resolutionNotes: z
        .string()
        .trim()
        .min(5, 'notesShort')
        .max(2000, 'descriptionLong'),
      refundAmount: z.number({ error: 'refundAmount' }).optional(),
    })
    .superRefine((value, ctx) => {
      const refunds =
        value.resolution === 'FULL_REFUND' ||
        value.resolution === 'PARTIAL_REFUND';
      if (!refunds) return;
      const amount = value.refundAmount;
      if (amount === undefined || !(amount > 0) || amount > maxRefund) {
        ctx.addIssue({
          code: 'custom',
          path: ['refundAmount'],
          message: 'refundAmount',
        });
      }
    });
}
export type ResolveDisputeFormValues = z.infer<
  ReturnType<typeof buildResolveDisputeSchema>
>;
