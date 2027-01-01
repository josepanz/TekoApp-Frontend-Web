import 'server-only';

// Decisión sobre el `mfaToken` (desafío entre la contraseña y el segundo factor): NO llega al
// JavaScript del navegador. El BFF lo guarda en una cookie httpOnly, Secure, SameSite=Strict,
// limitada a la ruta del segundo paso y con la misma vida que el desafío (5 minutos). Así un XSS no
// puede leerlo ni completar el login desde otro equipo. Se borra al completar el login o cuando el
// backend lo da por vencido; el backend además lo consume una sola vez.

export const MFA_CHALLENGE_COOKIE = 'mfaChallenge';
export const MFA_CHALLENGE_COOKIE_PATH = '/api/auth/login/mfa';
export const MFA_CHALLENGE_MAX_AGE_SECONDS = 5 * 60;

const ATTRIBUTES = `Path=${MFA_CHALLENGE_COOKIE_PATH}; HttpOnly; Secure; SameSite=Strict`;

export function mfaChallengeCookie(token: string): string {
  return `${MFA_CHALLENGE_COOKIE}=${encodeURIComponent(token)}; Max-Age=${MFA_CHALLENGE_MAX_AGE_SECONDS}; ${ATTRIBUTES}`;
}

export function clearMfaChallengeCookie(): string {
  return `${MFA_CHALLENGE_COOKIE}=; Max-Age=0; ${ATTRIBUTES}`;
}
