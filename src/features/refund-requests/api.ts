import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

// TODO: reemplazar estos tipos por los de types.generated.ts al regenerarlos contra el backend que
// ya expone solicitudes de reembolso (`pnpm generate:api-types`).
export type RefundRequestStatus =
  'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export const REFUND_REQUEST_STATUSES: RefundRequestStatus[] = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'CANCELLED',
];

export interface RefundRequest {
  referenceId: string;
  paymentReferenceId: string;
  /** null = todo lo reembolsable. */
  amount: number | null;
  currencyCode: string;
  reason: string;
  status: RefundRequestStatus;
  decisionReason: string | null;
  decidedAt: string | null;
  createdAt: string;
}

export interface AdminRefundRequest extends RefundRequest {
  requestedBy: { referenceId: string; firstName: string; lastName: string };
  decidedBy: string | null;
  refundTransactionRef: string | null;
  paymentStatus: components['schemas']['PaymentDetailResponseDTO']['status'];
  paymentTotalAmount: number;
  refundableAmount: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: components['schemas']['PaginationResponseDTO'];
}

export interface RefundRequestsParams {
  page?: number;
  pageSize?: number;
  status?: RefundRequestStatus;
  startDate?: string;
  endDate?: string;
}

export interface CreateRefundRequestDto {
  reason: string;
  amount?: number;
}

export type RefundDecision = 'approve' | 'reject';

function withQuery(path: string, params: RefundRequestsParams): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value));
  });
  const queryString = query.toString();
  return queryString ? `${path}?${queryString}` : path;
}

export function getAdminRefundRequests(
  params: RefundRequestsParams = {},
): Promise<Paginated<AdminRefundRequest>> {
  return apiFetch(withQuery('admin/refund-requests', params));
}

export function getAdminRefundRequest(
  referenceId: string,
): Promise<AdminRefundRequest> {
  return apiFetch(`admin/refund-requests/${referenceId}`);
}

export function decideRefundRequest(
  referenceId: string,
  decision: RefundDecision,
  decisionReason: string,
): Promise<AdminRefundRequest> {
  return apiFetch(`admin/refund-requests/${referenceId}/${decision}`, {
    method: 'POST',
    body: JSON.stringify({ decisionReason }),
  });
}

export function getMyRefundRequests(
  params: RefundRequestsParams = {},
): Promise<Paginated<RefundRequest>> {
  return apiFetch(withQuery('refund-requests/me', params));
}

export function createRefundRequest(
  paymentReferenceId: string,
  dto: CreateRefundRequestDto,
): Promise<RefundRequest> {
  return apiFetch(`payments/${paymentReferenceId}/refund-requests`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function cancelRefundRequest(
  referenceId: string,
): Promise<RefundRequest> {
  return apiFetch(`refund-requests/${referenceId}/cancel`, { method: 'POST' });
}
