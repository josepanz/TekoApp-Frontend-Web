import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  confirmMfaEnrollment,
  disableMfa,
  enrollMfa,
  getMfaStatus,
  regenerateRecoveryCodes,
} from './api';

const MFA_KEY = ['auth', 'mfa'] as const;
const SESSIONS_KEY = ['auth', 'sessions'] as const;

export function useMfaStatusQuery() {
  return useQuery({ queryKey: MFA_KEY, queryFn: getMfaStatus });
}

// `gcTime: 0`: la contraseña, el secreto y los códigos de recuperación no quedan en la caché.

export function useEnrollMfaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: enrollMfa,
    gcTime: 0,
    // Un 409 significa que el estado mostrado quedó viejo.
    onError: () => queryClient.invalidateQueries({ queryKey: MFA_KEY }),
  });
}

export function useConfirmMfaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: confirmMfaEnrollment,
    gcTime: 0,
    onSuccess: () => {
      // Activar el MFA cierra las demás sesiones.
      void queryClient.invalidateQueries({ queryKey: MFA_KEY });
      void queryClient.invalidateQueries({ queryKey: SESSIONS_KEY });
    },
  });
}

export function useDisableMfaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: disableMfa,
    gcTime: 0,
    onSettled: () => queryClient.invalidateQueries({ queryKey: MFA_KEY }),
  });
}

export function useRegenerateRecoveryCodesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: regenerateRecoveryCodes,
    gcTime: 0,
    onSettled: () => queryClient.invalidateQueries({ queryKey: MFA_KEY }),
  });
}
