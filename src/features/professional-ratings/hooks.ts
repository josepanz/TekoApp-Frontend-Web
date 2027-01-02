import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getMyProfessionalRatingStats,
  getMyReviews,
  rateClient,
  type GetMyReviewsParams,
} from './api';

export function useMyReviewsQuery(
  professionalReferenceId: string | undefined,
  params: GetMyReviewsParams,
) {
  return useQuery({
    queryKey: ['professional-reviews', professionalReferenceId, params],
    queryFn: () => getMyReviews(professionalReferenceId as string, params),
    enabled: professionalReferenceId !== undefined,
    placeholderData: keepPreviousData,
  });
}

export function useMyProfessionalRatingStatsQuery(
  professionalReferenceId: string | undefined,
) {
  return useQuery({
    queryKey: ['professional-rating-stats', professionalReferenceId],
    queryFn: () =>
      getMyProfessionalRatingStats(professionalReferenceId as string),
    enabled: professionalReferenceId !== undefined,
  });
}

export function useRateClientMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rateClient,
    onSuccess: () => {
      toast.success('Calificación enviada');
      void queryClient.invalidateQueries({ queryKey: ['ratings', 'service'] });
      void queryClient.invalidateQueries({
        queryKey: ['professional-services'],
      });
    },
  });
}
