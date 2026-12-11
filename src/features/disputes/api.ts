import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type Dispute = components['schemas']['DisputeResponseDTO'];
export type DisputeStatus = Dispute['status'];
export type DisputeReason = Dispute['reason'];
export type DisputeResolution = NonNullable<Dispute['resolution']>;
export type CreateDisputeDto = components['schemas']['CreateDisputeRequestDTO'];
export type ResolveDisputeDto =
  components['schemas']['ResolveDisputeRequestDTO'];
export type DisputesQueueResponse =
  components['schemas']['DisputesQueueResponseDTO'];

// GET /payments/:id/disputes — historial de un pago (cliente, profesional o staff), `{ data }` propio.
export async function getPaymentDisputes(
  paymentId: string,
): Promise<Dispute[]> {
  const res = await apiFetch<{ data: Dispute[] }>(
    `payments/${paymentId}/disputes`,
  );
  return res.data;
}

// POST /payments/:id/disputes — solo un pago COMPLETED/PARTIAL_REFUNDED y sin otra disputa
// OPEN/UNDER_REVIEW (409). La descripción pide >= 10 caracteres.
export function openDispute(
  paymentId: string,
  dto: CreateDisputeDto,
): Promise<Dispute> {
  return apiFetch<Dispute>(`payments/${paymentId}/disputes`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

// POST .../withdraw — solo quien la abrió y solo mientras sigue OPEN (409 si staff ya la tomó).
export function withdrawDispute(
  paymentId: string,
  disputeId: string,
): Promise<Dispute> {
  return apiFetch<Dispute>(
    `payments/${paymentId}/disputes/${disputeId}/withdraw`,
    { method: 'POST' },
  );
}

export interface GetDisputesQueueParams {
  page: number;
  pageSize: number;
  status?: DisputeStatus;
}

// GET /admin/disputes — cola paginada para staff (disputes.adjudication:manage).
export function getDisputesQueue({
  page,
  pageSize,
  status,
}: GetDisputesQueueParams): Promise<DisputesQueueResponse> {
  const query = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  if (status) query.set('status', status);
  return apiFetch<DisputesQueueResponse>(`admin/disputes?${query.toString()}`);
}

// PATCH /admin/disputes/:id/claim — OPEN -> UNDER_REVIEW (409 si otro staff ya la tomó).
export function claimDispute(disputeId: string): Promise<Dispute> {
  return apiFetch<Dispute>(`admin/disputes/${disputeId}/claim`, {
    method: 'PATCH',
  });
}

// PATCH /admin/disputes/:id/resolve — con FULL/PARTIAL_REFUND dispara el reembolso en la misma
// transacción (puede quedar como reembolso MANUAL pendiente, ver features/manual-refunds).
export function resolveDispute(
  disputeId: string,
  dto: ResolveDisputeDto,
): Promise<Dispute> {
  return apiFetch<Dispute>(`admin/disputes/${disputeId}/resolve`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}
