import {
  apiFetch,
  extractErrorInfo,
  isBackendEnvelope,
} from '@/core/api-client/client';
import { ApiError } from '@/core/api-client/errors';
import type { SecondFactor } from '@/features/auth/api';

// Contrato de `auth/mfa` escrito a mano: todavía no está en `types.generated.ts` (el backend lo
// agrega en la misma entrega; regenerar y reemplazar estos tipos cuando esté publicado).
export interface MfaStatus {
  enabled: boolean;
  enabledAt: string | null;
  recoveryCodesRemaining: number;
}

export interface MfaEnrollment {
  secret: string;
  otpauthUri: string;
}

export interface MfaRecoveryCodes {
  recoveryCodes: string[];
}

export function getMfaStatus(): Promise<MfaStatus> {
  return apiFetch<MfaStatus>('auth/mfa');
}

export function confirmMfaEnrollment(code: string): Promise<MfaRecoveryCodes> {
  return apiFetch<MfaRecoveryCodes>('auth/mfa/enroll/confirm', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

export function regenerateRecoveryCodes(
  code: string,
): Promise<MfaRecoveryCodes> {
  return apiFetch<MfaRecoveryCodes>('auth/mfa/recovery-codes', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
}

// Alta y baja piden la contraseña: van a rutas dedicadas del BFF, que la cifran.
async function postWithPassword(path: string, body: object): Promise<Response> {
  const response = await fetch(`/api/auth/mfa/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (response.ok) return response;

  const error: unknown = await response.json().catch(() => null);
  const { message, errorCode, details, fieldErrors, retryAfter } =
    extractErrorInfo(error, `Error ${response.status}`);
  throw new ApiError(
    response.status,
    message,
    error,
    errorCode,
    details,
    fieldErrors,
    retryAfter,
  );
}

export async function enrollMfa(password: string): Promise<MfaEnrollment> {
  const response = await postWithPassword('enroll', { password });
  const body: unknown = await response.json();
  return isBackendEnvelope<MfaEnrollment>(body)
    ? body.data
    : (body as MfaEnrollment);
}

export async function disableMfa(
  input: { password: string } & SecondFactor,
): Promise<void> {
  await postWithPassword('disable', input);
}
