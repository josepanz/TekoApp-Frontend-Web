import { z } from 'zod';

// Mismos límites que los DTOs del backend. Los mensajes son claves i18n (`refundRequests.errors.*`).
const reasonSchema = z
  .string()
  .trim()
  .min(10, 'reasonShort')
  .max(1000, 'reasonLong');

export const decisionSchema = z.object({ decisionReason: reasonSchema });

export type DecisionFormValues = z.infer<typeof decisionSchema>;

export function buildRefundRequestSchema(refundable: number) {
  return z.object({
    reason: reasonSchema,
    amount: z
      .number('amountInvalid')
      .min(0.01, 'amountInvalid')
      .max(refundable, 'amountExceeds')
      .optional(),
  });
}

export type RefundRequestFormValues = z.infer<
  ReturnType<typeof buildRefundRequestSchema>
>;
