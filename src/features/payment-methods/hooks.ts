import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import {
  createPaymentMethod,
  deletePaymentMethod,
  getPaymentMethods,
  updatePaymentMethod,
  type CreatePaymentMethodDto,
  type UpdatePaymentMethodDto,
} from './api';

const KEY = ['payment-methods'];

export function usePaymentMethodsQuery() {
  return useQuery({ queryKey: KEY, queryFn: getPaymentMethods });
}

function useMutationHandlers(successKey: 'created' | 'updated' | 'deleted') {
  const t = useTranslations('paymentMethods.toast');
  const queryClient = useQueryClient();
  return {
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: KEY });
      toast.success(t(successKey));
    },
    onError: (error: unknown) => {
      // 400 (único método) / 404 (ya no existe): se muestra el motivo del backend y se refresca.
      void queryClient.invalidateQueries({ queryKey: KEY });
      toast.error(error instanceof ApiError ? error.message : t('unexpected'));
    },
  };
}

export function useCreatePaymentMethodMutation() {
  const handlers = useMutationHandlers('created');
  return useMutation({
    mutationFn: (dto: CreatePaymentMethodDto) => createPaymentMethod(dto),
    ...handlers,
  });
}

export function useUpdatePaymentMethodMutation() {
  const handlers = useMutationHandlers('updated');
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePaymentMethodDto }) =>
      updatePaymentMethod(id, dto),
    ...handlers,
  });
}

export function useDeletePaymentMethodMutation() {
  const handlers = useMutationHandlers('deleted');
  return useMutation({
    mutationFn: (id: string) => deletePaymentMethod(id),
    ...handlers,
  });
}
