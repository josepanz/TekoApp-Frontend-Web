import {
  apiFetch,
  extractErrorInfo,
  isBackendEnvelope,
} from '@/core/api-client/client';
import { resolvePostLoginPath } from '@/core/auth/landing';
import { ApiError } from '@/core/api-client/errors';
import { captchaHeaders } from '@/core/captcha/header';
import type {
  LoginFormValues,
  NewPasswordFormValues,
  RegisterFormValues,
} from './schemas';

export const INVALID_CREDENTIALS_MESSAGE = 'Email o contraseña incorrectos.';

interface LoginResult {
  login?: boolean;
  accessToken?: string;
  /** La cuenta tiene MFA: falta el segundo factor y todavía no hay sesión. */
  mfaRequired?: boolean;
}

/** Segundo factor: código de la app o código de recuperación, exactamente uno. */
export type SecondFactor = { code: string } | { recoveryCode: string };

// Pega a /api/auth/login (ruta dedicada, no al proxy genérico /api/backend/*) — ver
// documentation/architecture.md, esta ruta cifra el password con RSA antes de reenviar al backend.
export async function login(
  values: LoginFormValues,
  captchaToken?: string,
): Promise<LoginResult> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...captchaHeaders(captchaToken),
    },
    body: JSON.stringify(values),
  });

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    // 401 -> mensaje generico: no se muestra el detalle del backend. Se conserva su `errorCode`
    // porque el formulario agrega el aviso de "cuenta sin contraseña" solo ante
    // INVALID_CREDENTIALS (la respuesta es la misma exista o no la cuenta).
    if (response.status === 401) {
      throw new ApiError(
        401,
        INVALID_CREDENTIALS_MESSAGE,
        body,
        extractErrorInfo(body, '').errorCode ?? 'INVALID_CREDENTIALS',
      );
    }
    // `/api/auth/login` reenvía el body del backend real tal cual en los errores que vienen de
    // ahí (envelope `{success:false,error:{...}}`) — mismo bug que tenía `parseErrorResponse` de
    // `client.ts`, reusa la misma corrección en vez de duplicarla otra vez acá.
    const { message, errorCode, details, fieldErrors, retryAfter } =
      extractErrorInfo(body, 'No se pudo iniciar sesión');
    throw new ApiError(
      response.status,
      message,
      body,
      errorCode,
      details,
      fieldErrors,
      retryAfter,
    );
  }

  const result = (
    isBackendEnvelope<LoginResult>(body) ? body.data : body
  ) as LoginResult;

  // Un 200 sin sesion (sin cookies) jamás se trata como éxito. Mocks "pelados" sin el campo
  // `login` se consideran éxito (compat).
  if (result.login === false) {
    throw new ApiError(200, 'No se pudo iniciar sesión', body, 'LOGIN_FAILED');
  }

  return result;
}

// Destino tras el login: `from` si existe; si no, segun rol (staff/compliance/profesional/cliente).
// Los permisos salen de `GET /auth/scope` y el perfil profesional de `GET /professionals/me` (404 si
// no es profesional). Cualquier falla degrada a `/` (home del cliente), nunca bloquea el login.
export async function getPostLoginPath(from?: string | null): Promise<string> {
  const [scope, professional] = await Promise.allSettled([
    apiFetch<{ permissions: { name: string }[] }>('auth/scope'),
    apiFetch<unknown>('professionals/me'),
  ]);
  return resolvePostLoginPath({
    from,
    permissions:
      scope.status === 'fulfilled'
        ? scope.value.permissions.map((p) => p.name)
        : [],
    isProfessional: professional.status === 'fulfilled' && !!professional.value,
  });
}

export type PasswordLinkKind = 'reset' | 'set';
export type AccountLinkKind = 'verification' | PasswordLinkKind;

const REQUEST_LINK_PATHS: Record<AccountLinkKind, string> = {
  verification: 'auth/email/send-verification',
  reset: 'auth/email/send-password-reset',
  set: 'auth/email/send-create-password',
};

export async function verifyEmail(token: string): Promise<true> {
  await apiFetch('auth/email/verify', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
  return true;
}

// El backend responde 202 exista o no la cuenta: cualquier error (400, 429, 5xx) es real.
export async function requestAccountLink(
  kind: AccountLinkKind,
  email: string,
  captchaToken?: string,
): Promise<void> {
  await apiFetch(REQUEST_LINK_PATHS[kind], {
    method: 'POST',
    headers: captchaHeaders(captchaToken),
    body: JSON.stringify({ email }),
  });
}

// Rutas dedicadas del BFF: cifran la contraseña antes de reenviarla al backend.
export async function setLinkPassword(
  kind: PasswordLinkKind,
  values: NewPasswordFormValues & { token: string },
): Promise<void> {
  const response = await fetch(`/api/auth/${kind}-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  if (response.ok) return;

  const body: unknown = await response.json().catch(() => null);
  const { message, errorCode, details, fieldErrors, retryAfter } =
    extractErrorInfo(body, 'No se pudo guardar la contraseña');
  throw new ApiError(
    response.status,
    fieldErrors[0]?.message ?? message,
    body,
    errorCode,
    details,
    fieldErrors,
    retryAfter,
  );
}

/** Segundo paso del login con MFA. El desafío viaja en una cookie httpOnly que pone el BFF. */
export async function loginWithMfa(factor: SecondFactor): Promise<void> {
  const response = await fetch('/api/auth/login/mfa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(factor),
  });
  if (response.ok) return;

  const body: unknown = await response.json().catch(() => null);
  const { message, errorCode, details, fieldErrors, retryAfter } =
    extractErrorInfo(body, 'No se pudo iniciar sesión');
  throw new ApiError(
    response.status,
    message,
    body,
    errorCode,
    details,
    fieldErrors,
    retryAfter,
  );
}

export async function logout(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' });
}

// Pega a /api/auth/register (ruta dedicada, no al proxy genérico /api/backend/*) — mismo motivo
// que login: cifra password/confirmPassword con RSA antes de reenviar al backend (POST /onboarding).
export async function register(
  values: RegisterFormValues,
  captchaToken?: string,
): Promise<void> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...captchaHeaders(captchaToken),
    },
    body: JSON.stringify(values),
  });

  // 202 uniforme (correo nuevo o ya registrado): no hay nada que leer del cuerpo.
  if (response.ok) return;

  const body: unknown = await response.json().catch(() => null);
  const { message, errorCode, details, fieldErrors, retryAfter } =
    extractErrorInfo(body, 'No se pudo crear la cuenta');
  throw new ApiError(
    response.status,
    message,
    body,
    errorCode,
    details,
    fieldErrors,
    retryAfter,
  );
}
