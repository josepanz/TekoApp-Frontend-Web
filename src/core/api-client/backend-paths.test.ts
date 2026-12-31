/**
 * Suite: validación de los segmentos que el proxy reenvía al backend.
 * Casos: CP-WEB-SEC-334 (ver test/qa/casos/CP-SEC.md)
 * Tipo: unitaria   Prioridad: P1
 */
import { describe, expect, it } from 'vitest';
import {
  isSafePathSegment,
  requiresClientToken,
  resolveBackendPath,
} from './backend-paths';

describe('isSafePathSegment', () => {
  it.each([
    'users',
    '3f2b9c1e-0000-4000-8000-000000000000',
    'reporte.csv',
    '...x',
    'nombre%20con%20espacio',
  ])('acepta %s', (segment) => {
    expect(isSafePathSegment(segment)).toBe(true);
  });

  it.each([
    '',
    '.',
    '..',
    'a/b',
    'a\\b',
    '%2e',
    '%2E%2e',
    '.%2e',
    'a%2Fb',
    'a%5Cb',
    '%252e%252e',
    'a%zz',
    'a?b',
    'a%23b',
    '.\t.',
  ])('rechaza %j', (segment) => {
    expect(isSafePathSegment(segment)).toBe(false);
  });
});

describe('resolveBackendPath', () => {
  it('prefija la versión', () => {
    expect(resolveBackendPath('auth/scope')).toBe('v1/auth/scope');
  });

  it.each(['../health', 'users/../admin', 'users//1', 'users/%2e%2e/x'])(
    'lanza ante %s',
    (path) => {
      expect(() => resolveBackendPath(path)).toThrow();
    },
  );
});

describe('requiresClientToken', () => {
  it.each([
    'auth/mfa',
    'auth/mfa/enroll',
    'auth/mfa/enroll/confirm',
    'auth/mfa/disable',
    'auth/mfa/recovery-codes',
  ])('la ruta del MFA propio %s usa el Bearer del usuario', (path) => {
    expect(requiresClientToken(path)).toBe(false);
  });

  it('la ruta eliminada auth/verification-status ya no está en la lista', () => {
    expect(requiresClientToken('auth/verification-status')).toBe(false);
  });

  it.each([
    'auth/captcha-config',
    'auth/login',
    'auth/login/mfa',
    'auth/create-password',
    'auth/change-expired-password',
    'auth/forgot-password',
    'auth/nonce',
    'auth/public-key',
    'auth/refresh-token',
    'auth/logout',
    'auth/email/verify',
    'auth/email/send-verification',
    'auth/email/send-create-password',
    'auth/email/send-password-reset',
    'onboarding',
  ])('CP-WEB-M2M-009: la ruta previa %s usa el token de cliente', (path) => {
    expect(requiresClientToken(path)).toBe(true);
  });
});
