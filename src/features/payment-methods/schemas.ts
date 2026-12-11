import { z } from 'zod';

export const CARD_TYPES = ['CREDIT_CARD', 'DEBIT_CARD'] as const;

// Mensajes = claves de `paymentMethods.form.errors.*`. Solo se piden marca, últimos 4 y vencimiento:
// el número completo y el CVV NUNCA pasan por TekoApp (los captura la pasarela).
export const paymentMethodFormSchema = z
  .object({
    name: z.string().trim().min(1, 'required').max(60, 'tooLong'),
    type: z.enum(['CREDIT_CARD', 'DEBIT_CARD', 'CASH']),
    cardBrand: z.string().optional(),
    cardLast4: z.string().optional(),
    cardExpMonth: z.number({ error: 'month' }).optional(),
    cardExpYear: z.number({ error: 'year' }).optional(),
    isDefault: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.type === 'CASH') return;
    if (!value.cardBrand) {
      ctx.addIssue({
        code: 'custom',
        path: ['cardBrand'],
        message: 'required',
      });
    }
    if (!/^\d{4}$/.test(value.cardLast4 ?? '')) {
      ctx.addIssue({ code: 'custom', path: ['cardLast4'], message: 'last4' });
    }
    const month = value.cardExpMonth;
    const year = value.cardExpYear;
    if (
      month === undefined ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['cardExpMonth'],
        message: 'month',
      });
    }
    const now = new Date();
    if (
      year === undefined ||
      !Number.isInteger(year) ||
      year < now.getFullYear()
    ) {
      ctx.addIssue({ code: 'custom', path: ['cardExpYear'], message: 'year' });
    } else if (
      month !== undefined &&
      year === now.getFullYear() &&
      month < now.getMonth() + 1
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['cardExpMonth'],
        message: 'expired',
      });
    }
  });

export type PaymentMethodFormValues = z.infer<typeof paymentMethodFormSchema>;
