import { http, HttpResponse } from 'msw';

// Doble de `auth/mfa` para tests de componentes. `123456` es el código válido.
export const RECOVERY_CODES = ['abcde-fgh23', 'bcdef-ghi34'];

export function mfaError(
  status: number,
  errorCode: string,
  extra: Record<string, unknown> = {},
) {
  return HttpResponse.json(
    {
      success: false,
      error: { code: status, message: errorCode, errorCode, ...extra },
    },
    { status },
  );
}

export const mfaStatus = (enabled: boolean) => ({
  enabled,
  enabledAt: enabled ? '2026-12-01T13:00:00.000Z' : null,
  recoveryCodesRemaining: enabled ? 8 : 0,
});

export const mfaHandlers = [
  http.get('/api/backend/auth/mfa', () =>
    HttpResponse.json({ success: true, data: mfaStatus(false) }),
  ),
  http.post('/api/auth/mfa/enroll', () =>
    HttpResponse.json({
      success: true,
      data: {
        secret: 'JBSWY3DPEHPK3PXP',
        otpauthUri:
          'otpauth://totp/TekoApp:ana%40tekoapp.com.py?secret=JBSWY3DPEHPK3PXP&issuer=TekoApp',
      },
    }),
  ),
  http.post('/api/backend/auth/mfa/enroll/confirm', async ({ request }) => {
    const { code } = (await request.json()) as { code: string };
    return code === '123456'
      ? HttpResponse.json({
          success: true,
          data: { recoveryCodes: RECOVERY_CODES },
        })
      : mfaError(400, 'MFA_INVALID_CODE');
  }),
  http.post(
    '/api/auth/mfa/disable',
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.post('/api/backend/auth/mfa/recovery-codes', () =>
    HttpResponse.json({
      success: true,
      data: { recoveryCodes: RECOVERY_CODES },
    }),
  ),
];
