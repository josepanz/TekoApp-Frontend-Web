import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import {
  getServiceRatings,
  updateRating,
  type UpdateRatingRequest,
} from './api';

export const SERVICE_RATINGS_KEY = ['ratings', 'service'] as const;

export function useServiceRatingsQuery(serviceId: string) {
  return useQuery({
    queryKey: [...SERVICE_RATINGS_KEY, serviceId],
    queryFn: () => getServiceRatings(serviceId),
  });
}

export function useUpdateRatingMutation(serviceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateRatingRequest }) =>
      updateRating(id, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...SERVICE_RATINGS_KEY, serviceId],
      });
      void queryClient.invalidateQueries({
        queryKey: ['professional-reviews'],
      });
    },
    onError: (error) => {
      // 400 fuera de ventana / 403 no autor: el backend ya manda el motivo.
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'No se pudo guardar la calificación. Intentá de nuevo.',
      );
    },
  });
}
