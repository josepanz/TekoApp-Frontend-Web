import { apiFetch } from '@/core/api-client/client';
import { ApiError } from '@/core/api-client/errors';

/** Ítem de `GET /auth/sessions`, ordenado por el backend por `lastUsedAt` descendente. */
export interface UserSession {
  id: string;
  userAgent: string | null;
  ip: string | null;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  current: boolean;
}

export function listSessions(): Promise<UserSession[]> {
  return apiFetch<UserSession[]>('auth/sessions');
}

export function revokeSession(id: string): Promise<void> {
  return apiFetch<void>(`auth/sessions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function revokeOtherSessions(): Promise<{ revoked: number }> {
  return apiFetch<{ revoked: number }>('auth/sessions/revoke-others', {
    method: 'POST',
  });
}

/** `404`: la sesión ya no existe (o no es del usuario). */
export function isSessionNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

/** `409 CURRENT_SESSION_UNKNOWN`: token anterior a las sesiones; hay que volver a ingresar. */
export function isCurrentSessionUnknownError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 409 &&
    (error.errorCode === 'CURRENT_SESSION_UNKNOWN' ||
      // Forma sin envelope de los dobles de prueba.
      (error.body as { code?: unknown } | undefined)?.code ===
        'CURRENT_SESSION_UNKNOWN')
  );
}
