import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type ConfirmManualRefundDto =
  components['schemas']['ConfirmManualRefundRequestDTO'];
export type Payment = components['schemas']['PaymentDetailResponseDTO'];

// El Swagger no documenta el cuerpo de GET /admin/payments/refunds/pending-manual (200 sin schema,
// DEF-BE-059), por eso el tipo sale de la respuesta real.
export interface PendingManualRefund {
  // referenceId de la transacción de reembolso: es el `:refundId` del confirm.
  transactionId: string;
  // referenceId del pago.
  paymentId: string;
  amount: number;
  reason: string;
  refundReason?: string | null;
  createdAt: string;
}

export function getPendingManualRefunds(): Promise<PendingManualRefund[]> {
  return apiFetch<PendingManualRefund[]>(
    'admin/payments/refunds/pending-manual',
  );
}

// POST /admin/payments/:id/refunds/:refundId/confirm — staff confirma que hizo la transferencia
// (PENDING_MANUAL -> COMPLETED). La nota es obligatoria y queda auditada.
export function confirmManualRefund(
  paymentId: string,
  refundId: string,
  dto: ConfirmManualRefundDto,
): Promise<Payment> {
  return apiFetch<Payment>(
    `admin/payments/${paymentId}/refunds/${refundId}/confirm`,
    { method: 'POST', body: JSON.stringify(dto) },
  );
}
