import { useMutation, useQuery } from '@tanstack/react-query';
import {
  login,
  loginWithMfa,
  register,
  requestAccountLink,
  setLinkPassword,
  verifyEmail,
  type AccountLinkKind,
  type PasswordLinkKind,
} from './api';
import type {
  LoginFormValues,
  NewPasswordFormValues,
  RegisterFormValues,
} from './schemas';

export function useLoginMutation() {
  return useMutation({
    mutationFn: ({
      values,
      captchaToken,
    }: {
      values: LoginFormValues;
      captchaToken?: string;
    }) => login(values, captchaToken),
  });
}

export function useLoginMfaMutation() {
  return useMutation({ mutationFn: loginWithMfa, gcTime: 0 });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: ({
      values,
      captchaToken,
    }: {
      values: RegisterFormValues;
      captchaToken?: string;
    }) => register(values, captchaToken),
  });
}

// El link es de un solo uso: una única llamada, sin reintentos ni refetch automáticos. El token no
// forma parte de la clave para que no quede en la caché.
export function useVerifyEmailQuery(token: string | null) {
  return useQuery({
    queryKey: ['auth', 'verify-email'],
    queryFn: () => verifyEmail(token ?? ''),
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

export function useRequestLinkMutation(kind: AccountLinkKind) {
  return useMutation({
    mutationFn: ({
      email,
      captchaToken,
    }: {
      email: string;
      captchaToken?: string;
    }) => requestAccountLink(kind, email, captchaToken),
  });
}

export function useLinkPasswordMutation(kind: PasswordLinkKind) {
  return useMutation({
    mutationFn: (values: NewPasswordFormValues & { token: string }) =>
      setLinkPassword(kind, values),
    gcTime: 0,
  });
}
