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
  claimDispute,
  getDisputesQueue,
  getPaymentDisputes,
  openDispute,
  resolveDispute,
  withdrawDispute,
  type CreateDisputeDto,
  type GetDisputesQueueParams,
  type ResolveDisputeDto,
} from './api';

const KEY = 'disputes';

export function usePaymentDisputesQuery(paymentId: string) {
  return useQuery({
    queryKey: [KEY, 'payment', paymentId],
    queryFn: () => getPaymentDisputes(paymentId),
    throwOnError: false,
  });
}

export function useDisputesQueueQuery(params: GetDisputesQueueParams) {
  return useQuery({
    queryKey: [KEY, 'queue', params],
    queryFn: () => getDisputesQueue(params),
    placeholderData: keepPreviousData,
  });
}

function useHandlers(
  successKey: 'opened' | 'withdrawn' | 'claimed' | 'resolved',
) {
  const t = useTranslations('disputes.toast');
  const queryClient = useQueryClient();
  return {
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [KEY] });
      void queryClient.invalidateQueries({ queryKey: ['payments'] });
      void queryClient.invalidateQueries({ queryKey: ['manual-refunds'] });
      toast.success(t(successKey));
    },
    onError: (error: unknown) => {
      // 409: ya fue tomada/retirada/resuelta por otra persona. Se refresca el estado real.
      void queryClient.invalidateQueries({ queryKey: [KEY] });
      toast.error(error instanceof ApiError ? error.message : t('unexpected'));
    },
  };
}

export function useOpenDisputeMutation(paymentId: string) {
  const handlers = useHandlers('opened');
  return useMutation({
    mutationFn: (dto: CreateDisputeDto) => openDispute(paymentId, dto),
    ...handlers,
  });
}

export function useWithdrawDisputeMutation(paymentId: string) {
  const handlers = useHandlers('withdrawn');
  return useMutation({
    mutationFn: (disputeId: string) => withdrawDispute(paymentId, disputeId),
    ...handlers,
  });
}

export function useClaimDisputeMutation() {
  const handlers = useHandlers('claimed');
  return useMutation({
    mutationFn: (disputeId: string) => claimDispute(disputeId),
    ...handlers,
  });
}

export function useResolveDisputeMutation(disputeId: string) {
  const handlers = useHandlers('resolved');
  return useMutation({
    mutationFn: (dto: ResolveDisputeDto) => resolveDispute(disputeId, dto),
    ...handlers,
  });
}
