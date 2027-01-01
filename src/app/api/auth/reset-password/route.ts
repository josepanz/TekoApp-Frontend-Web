import type { NextRequest } from 'next/server';
import { forwardLinkPassword } from '@/core/auth/link-password';

// Ruta dedicada (no pasa por el proxy genérico) porque cifra la contraseña con RSA.
export function POST(request: NextRequest): Promise<Response> {
  return forwardLinkPassword(request, 'reset');
}
