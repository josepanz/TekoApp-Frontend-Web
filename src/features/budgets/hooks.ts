import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import {
  acceptAdditionalBudget,
  createAdditionalBudget,
  createServiceOffer,
  getAdditionalBudgets,
  rejectAdditionalBudget,
  getBudgetOptions,
  generateContract,
  getServiceOffers,
  replaceBudgetOptions,
  selectBudgetOption,
  type BudgetOptionInput,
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
      selectedItemReferenceIds,
    }: {
      requestId: string;
      optionId: string;
      selectedItemReferenceIds?: string[];
    }) =>
      selectBudgetOption(serviceId, requestId, optionId, {
        selectedItemReferenceIds,
      }),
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

// ─── Presupuestos adicionales (H-06) ─────────────────────────────────────────────────────────
const ADDITIONAL_KEY = 'additional-budgets';

export function useAdditionalBudgetsQuery(serviceId: string) {
  return useQuery({
    queryKey: [ADDITIONAL_KEY, serviceId],
    queryFn: () => getAdditionalBudgets(serviceId),
    throwOnError: false,
  });
}

function useInvalidateAdditional(serviceId: string) {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({
      queryKey: [ADDITIONAL_KEY, serviceId],
    });
    void queryClient.invalidateQueries({ queryKey: ['my-client-services'] });
    void queryClient.invalidateQueries({ queryKey: ['services'] });
  };
}

export function useCreateAdditionalBudgetMutation(serviceId: string) {
  const t = useTranslations('budgets.additional');
  const invalidate = useInvalidateAdditional(serviceId);
  const onError = useErrorToast();
  return useMutation({
    mutationFn: (dto: BudgetOptionInput) =>
      createAdditionalBudget(serviceId, dto),
    onSuccess: () => {
      toast.success(t('sent'));
      invalidate();
    },
    onError,
  });
}

export function useAnswerAdditionalBudgetMutation(serviceId: string) {
  const t = useTranslations('budgets.additional');
  const invalidate = useInvalidateAdditional(serviceId);
  const onError = useErrorToast();
  return useMutation({
    mutationFn: ({
      budgetId,
      accept,
      selectedItemReferenceIds,
    }: {
      budgetId: string;
      accept: boolean;
      selectedItemReferenceIds?: string[];
    }) =>
      accept
        ? acceptAdditionalBudget(serviceId, budgetId, {
            selectedItemReferenceIds,
          })
        : rejectAdditionalBudget(serviceId, budgetId),
    onSuccess: (_budget, { accept }) => {
      toast.success(accept ? t('accepted') : t('rejected'));
      invalidate();
    },
    onError: (error) => {
      // 409: ya se respondió (o el servicio cambió de estado). Se refresca el estado real.
      if (error instanceof ApiError && error.status === 409) invalidate();
      onError(error);
    },
  });
}
