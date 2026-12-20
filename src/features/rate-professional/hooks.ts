import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { rateProfessional } from './api';

export function useRateProfessionalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rateProfessional,
    onSuccess: () => {
      toast.success('Calificación enviada');
      void queryClient.invalidateQueries({ queryKey: ['ratings', 'service'] });
      void queryClient.invalidateQueries({ queryKey: ['my-client-services'] });
    },
  });
}
