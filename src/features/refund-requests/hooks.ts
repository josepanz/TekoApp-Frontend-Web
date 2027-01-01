import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import {
  cancelRefundRequest,
  createRefundRequest,
  decideRefundRequest,
  getAdminRefundRequest,
  getAdminRefundRequests,
  getMyRefundRequests,
  type CreateRefundRequestDto,
  type RefundDecision,
  type RefundRequestsParams,
} from './api';

export const REFUND_REQUESTS_QUERY_KEY = 'refund-requests';
/** Tope de `pageSize` del backend. */
const MINE_PAGE_SIZE = 100;

export function useAdminRefundRequestsQuery(
  params: RefundRequestsParams,
  enabled = true,
) {
  return useQuery({
    queryKey: [REFUND_REQUESTS_QUERY_KEY, 'admin', params],
    queryFn: () => getAdminRefundRequests(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useAdminRefundRequestQuery(referenceId: string) {
  return useQuery({
    queryKey: [REFUND_REQUESTS_QUERY_KEY, 'admin', 'detail', referenceId],
    queryFn: () => getAdminRefundRequest(referenceId),
  });
}

// Accesorio dentro del detalle de un pago: si falla no se tumba la pantalla.
export function useMyRefundRequestsQuery() {
  return useQuery({
    queryKey: [REFUND_REQUESTS_QUERY_KEY, 'me'],
    queryFn: () => getMyRefundRequests({ pageSize: MINE_PAGE_SIZE }),
    throwOnError: false,
  });
}

function useInvalidate() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({
      queryKey: [REFUND_REQUESTS_QUERY_KEY],
    });
    void queryClient.invalidateQueries({ queryKey: ['payments'] });
  };
}

export function useDecideRefundRequestMutation(
  referenceId: string,
  decision: RefundDecision,
) {
  const t = useTranslations('refundRequests.toast');
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (decisionReason: string) =>
      decideRefundRequest(referenceId, decision, decisionReason),
    onSuccess: () => {
      invalidate();
      toast.success(t(decision === 'approve' ? 'approved' : 'rejected'));
    },
    // El error se explica en el diálogo; se refresca por si otra persona ya la decidió.
    onError: invalidate,
  });
}

export function useCreateRefundRequestMutation(paymentReferenceId: string) {
  const t = useTranslations('refundRequests.toast');
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (dto: CreateRefundRequestDto) =>
      createRefundRequest(paymentReferenceId, dto),
    onSuccess: () => {
      invalidate();
      toast.success(t('requested'));
    },
    onError: (error) => {
      invalidate();
      toast.error(error instanceof ApiError ? error.message : t('unexpected'));
    },
  });
}

export function useCancelRefundRequestMutation() {
  const t = useTranslations('refundRequests.toast');
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: cancelRefundRequest,
    onSuccess: () => {
      invalidate();
      toast.success(t('cancelled'));
    },
    onError: (error) => {
      invalidate();
      toast.error(error instanceof ApiError ? error.message : t('unexpected'));
    },
  });
}
