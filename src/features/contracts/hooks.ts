import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import {
  getAdminContractsQueue,
  getContract,
  getContractPdfUrl,
  getMyContracts,
  signContract,
  type GetAdminContractsParams,
  type SignContractDto,
} from './api';

export function useAdminContractsQueueQuery(params: GetAdminContractsParams) {
  return useQuery({
    queryKey: ['contracts', 'queue', params],
    queryFn: () => getAdminContractsQueue(params),
    placeholderData: keepPreviousData,
  });
}

export function useMyContractsQuery() {
  return useQuery({
    queryKey: ['contracts', 'mine'],
    queryFn: getMyContracts,
  });
}

export function useContractQuery(referenceId: string) {
  return useQuery({
    queryKey: ['contracts', 'detail', referenceId],
    queryFn: () => getContract(referenceId),
    // El 403 de un tercero se explica inline: no debe tumbar la pantalla con el error boundary.
    throwOnError: false,
    // Un 403/404 (tercero o inexistente) no se arregla reintentando.
    retry: (count, error) =>
      !(error instanceof ApiError && error.status < 500) && count < 1,
  });
}

export function useSignContractMutation(referenceId: string) {
  const t = useTranslations('myContracts.detail');
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: SignContractDto) => signContract(referenceId, dto),
    onSuccess: (contract) => {
      queryClient.setQueryData(['contracts', 'detail', referenceId], contract);
      void queryClient.invalidateQueries({ queryKey: ['contracts'] });
      toast.success(t('signed'));
    },
    onError: (error) => {
      // 409: fuera de turno o ya firmado. Se refresca para mostrar el estado real.
      if (error instanceof ApiError && error.status === 409) {
        void queryClient.invalidateQueries({ queryKey: ['contracts'] });
      }
      toast.error(error instanceof ApiError ? error.message : t('unexpected'));
    },
  });
}

export function useContractPdfMutation(referenceId: string) {
  const t = useTranslations('myContracts.detail');
  return useMutation({
    mutationFn: () => getContractPdfUrl(referenceId),
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : t('pdfError'));
    },
  });
}
