import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import {
  confirmManualRefund,
  getPendingManualRefunds,
  type ConfirmManualRefundDto,
} from './api';

export function usePendingManualRefundsQuery() {
  return useQuery({
    queryKey: ['manual-refunds', 'pending'],
    queryFn: getPendingManualRefunds,
  });
}

export function useConfirmManualRefundMutation(
  paymentId: string,
  refundId: string,
) {
  const t = useTranslations('manualRefunds.toast');
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: ConfirmManualRefundDto) =>
      confirmManualRefund(paymentId, refundId, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['manual-refunds'] });
      void queryClient.invalidateQueries({ queryKey: ['payments'] });
      toast.success(t('confirmed'));
    },
    onError: (error) => {
      // 404/409: ya confirmado por otra persona. Se refresca la cola.
      void queryClient.invalidateQueries({ queryKey: ['manual-refunds'] });
      toast.error(error instanceof ApiError ? error.message : t('unexpected'));
    },
  });
}
