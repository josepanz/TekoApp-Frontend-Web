import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import {
  createServiceOffer,
  getBudgetOptions,
  generateContract,
  getServiceOffers,
  replaceBudgetOptions,
  selectBudgetOption,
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
    throwOnError: false,
    enabled: !!requestId,
  });
}

export function useServiceOffersQuery(serviceId: string) {
  return useQuery({
    queryKey: [OFFERS_KEY, serviceId],
    queryFn: () => getServiceOffers(serviceId),
    // 403 para un cliente que no es dueño del servicio: se muestra inline.
    throwOnError: false,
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
export function useSelectBudgetOptionMutation(serviceId: string) {
  const t = useTranslations('budgets');
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({
      requestId,
      optionId,
    }: {
      requestId: string;
      optionId: string;
    }) => selectBudgetOption(serviceId, requestId, optionId),
    onSuccess: () => {
      toast.success(t('compare.selected'));
      void queryClient.invalidateQueries({ queryKey: [BUDGETS_KEY] });
      void queryClient.invalidateQueries({ queryKey: [OFFERS_KEY] });
      void queryClient.invalidateQueries({ queryKey: ['my-client-services'] });
      void queryClient.invalidateQueries({ queryKey: ['services'] });
    },
    onError: (error) => {
      // 409: la oferta ya no está pendiente (otra opción ya se eligió). Se refresca el estado real.
      if (error instanceof ApiError && error.status === 409) {
        void queryClient.invalidateQueries({ queryKey: [BUDGETS_KEY] });
        void queryClient.invalidateQueries({ queryKey: [OFFERS_KEY] });
      }
      onError(error);
    },
  });
}

export function useGenerateContractMutation() {
  const queryClient = useQueryClient();
  const onError = useErrorToast();
  return useMutation({
    mutationFn: (optionId: string) => generateContract(optionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['contracts'] });
    },
    onError,
  });
}
