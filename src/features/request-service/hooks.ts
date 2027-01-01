import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  createServiceRequest,
  getActiveCategories,
  getServiceTypes,
  type CreateServiceRequest,
} from './api';

export function useActiveCategoriesQuery() {
  return useQuery({
    queryKey: ['categories', 'active'],
    queryFn: getActiveCategories,
  });
}

export function useServiceTypesQuery() {
  return useQuery({
    queryKey: ['service-types'],
    queryFn: getServiceTypes,
  });
}

export function useCreateServiceRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      dto,
      captchaToken,
    }: {
      dto: CreateServiceRequest;
      captchaToken?: string;
    }) => createServiceRequest(dto, captchaToken),
    onSuccess: () => {
      // La home y "Mis servicios" comparten esta caché: sin invalidar, mostrarían la lista vieja.
      void queryClient.invalidateQueries({ queryKey: ['my-client-services'] });
      toast.success(
        'Solicitud enviada. Te avisaremos cuando un profesional la acepte.',
      );
    },
  });
}
