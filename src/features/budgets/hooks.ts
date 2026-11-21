import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import {
  createServiceOffer,
  getBudgetOptions,
  getServiceOffers,
  replaceBudgetOptions,
  type CreateServiceOfferDto,
  type ReplaceBudgetOptionsDto,
} from './api';

const BUDGETS_KEY = 'budgets';
const OFFERS_KEY = 'service-offers';

export function useBudgetOptionsQuery(
  serviceId: string,
  requestId: string | undefined,
) {
  return useQuery({
    queryKey: [BUDGETS_KEY, serviceId, requestId],
    queryFn: () => getBudgetOptions(serviceId, requestId as string),
    enabled: !!requestId,
  });
}

export function useServiceOffersQuery(serviceId: string) {
  return useQuery({
    queryKey: [OFFERS_KEY, serviceId],
    queryFn: () => getServiceOffers(serviceId),
  });
}

function useErrorToast() {
  const t = useTranslations('budgets');
  return (error: unknown) =>
    toast.error(error instanceof ApiError ? error.message : t('unexpected'));
}

export function useCreateOfferMutation(serviceId: string) {
  const onError = useErrorToast();
  return useMutation({
    mutationFn: (dto: CreateServiceOfferDto) =>
      createServiceOffer(serviceId, dto),
    onError,
  });
}

export function useReplaceBudgetMutation(serviceId: string, requestId: string) {
  const t = useTranslations('budgets');
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: (dto: ReplaceBudgetOptionsDto) =>
      replaceBudgetOptions(serviceId, requestId, dto),
    onSuccess: (options) => {
      queryClient.setQueryData([BUDGETS_KEY, serviceId, requestId], options);
      toast.success(t('builder.saved'));
    },
    onError,
  });
}
