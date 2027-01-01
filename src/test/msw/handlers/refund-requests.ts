import { http, HttpResponse } from 'msw';
import type {
  AdminRefundRequest,
  RefundRequest,
} from '@/features/refund-requests/api';

export const buildRefundRequest = (
  overrides: Partial<RefundRequest> = {},
): RefundRequest => ({
  referenceId: 'rr-1',
  paymentReferenceId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  amount: null,
  currencyCode: 'PYG',
  reason: 'El profesional no terminó el trabajo',
  status: 'PENDING',
  decisionReason: null,
  decidedAt: null,
  createdAt: '2026-12-20T15:00:00.000Z',
  ...overrides,
});

export const buildAdminRefundRequest = (
  overrides: Partial<AdminRefundRequest> = {},
): AdminRefundRequest => ({
  ...buildRefundRequest(),
  requestedBy: { referenceId: 'user-1', firstName: 'Ana', lastName: 'Gómez' },
  decidedBy: null,
  refundTransactionRef: null,
  paymentStatus: 'COMPLETED',
  paymentTotalAmount: 150000,
  refundableAmount: 150000,
  ...overrides,
});

export const pageOfRequests = <T>(data: T[]) => ({
  data,
  pagination: { total: data.length, page: 1, pageSize: 10, totalPages: 1 },
});

export const refundRequestsHandlers = [
  http.get('/api/backend/refund-requests/me', () =>
    HttpResponse.json(pageOfRequests([])),
  ),
  http.get('/api/backend/admin/refund-requests', () =>
    HttpResponse.json(pageOfRequests([buildAdminRefundRequest()])),
  ),
  http.get('/api/backend/admin/refund-requests/:referenceId', () =>
    HttpResponse.json(buildAdminRefundRequest()),
  ),
];
