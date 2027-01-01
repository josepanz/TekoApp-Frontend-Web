import type { Payment, PaymentStatus } from './api';

// Mismo criterio que `PaymentDbService.refundPayment` del backend: son reembolsables los pagos
// cobrados (PAID/COMPLETED) y los ya reembolsados parcialmente (reembolsos parciales sucesivos).
// REFUNDED, PENDING, PROCESSING, FAILED y CANCELLED se rechazan.
export const REFUNDABLE_STATUSES: PaymentStatus[] = [
  'PAID',
  'COMPLETED',
  'PARTIAL_REFUNDED',
];

// `refundDetails` es un JSON libre del backend (el Swagger lo tipa como objeto vacío): el acumulado
// reembolsado vive en `refundDetails.refundedAmount`.
export function getRefundedAmount(payment: Payment): number {
  const refunded = (
    payment.refundDetails as Record<string, unknown> | undefined
  )?.refundedAmount;
  return typeof refunded === 'number' ? refunded : 0;
}

// Saldo que todavía se puede reembolsar (total cobrado menos lo ya reembolsado).
export function getRefundableBalance(payment: Payment): number {
  return Math.max(0, payment.totalAmount - getRefundedAmount(payment));
}
