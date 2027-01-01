import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  applyPromotion,
  createPromotion,
  deletePromotion,
  getPromotionById,
  getPromotions,
  updatePromotion,
  validatePromotion,
  type CreatePromotionRequest,
  type UpdatePromotionRequest,
} from './api';
import { ApiError } from '@/core/api-client/errors';

// El backend explica el motivo (código repetido, falta de permiso, promo inexistente): se muestra tal
// cual en vez de un texto genérico que no deja corregir nada (DEF-WEB-015).
function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export const PROMOTIONS_QUERY_KEY = ['promotions'] as const;

export function usePromotionsQuery() {
  return useQuery({
    queryKey: PROMOTIONS_QUERY_KEY,
    queryFn: getPromotions,
  });
}

export function usePromotionDetailQuery(id: string) {
  return useQuery({
    queryKey: ['promotions', 'detail', id],
    queryFn: () => getPromotionById(id),
  });
}

export function useCreatePromotionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreatePromotionRequest) => createPromotion(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROMOTIONS_QUERY_KEY });
      toast.success('Promoción creada correctamente.');
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'No se pudo crear la promoción. Intentá de nuevo.',
        ),
      );
    },
  });
}

export function useUpdatePromotionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePromotionRequest }) =>
      updatePromotion(id, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROMOTIONS_QUERY_KEY });
      toast.success('Promoción actualizada correctamente.');
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'No se pudo actualizar la promoción. Intentá de nuevo.',
        ),
      );
    },
  });
}

export function useDeletePromotionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deletePromotion(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROMOTIONS_QUERY_KEY });
      toast.success('Promoción desactivada correctamente.');
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'No se pudo desactivar la promoción. Intentá de nuevo.',
        ),
      );
    },
  });
}

export function useValidatePromotionMutation() {
  return useMutation({ mutationFn: validatePromotion });
}

export function useApplyPromotionMutation() {
  return useMutation({ mutationFn: applyPromotion });
}
