import type { NextRequest } from 'next/server';
import { forwardMfaPassword } from '@/core/auth/mfa-password-forward';

// Ruta dedicada (no pasa por el proxy genérico) porque cifra la contraseña con RSA.
export function POST(request: NextRequest): Promise<Response> {
  return forwardMfaPassword(request, 'auth/mfa/disable');
}
