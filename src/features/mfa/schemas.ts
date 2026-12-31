import { z } from 'zod';

// Mensajes traducidos por quien arma el formulario.

export function passwordSchema(messages: { password: string }) {
  return z.object({ password: z.string().min(1, messages.password) });
}

export type PasswordValues = { password: string };

export function totpSchema(messages: { code: string }) {
  return z.object({
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, messages.code),
  });
}

export type TotpValues = { code: string };

/** Desactivar: contraseña y, según `method`, código de la app o de recuperación. */
export function disableSchema(
  method: 'code' | 'recovery',
  messages: { password: string; code: string; recovery: string },
) {
  const factor =
    method === 'code'
      ? z
          .string()
          .trim()
          .regex(/^\d{6}$/, messages.code)
      : z.string().trim().min(1, messages.recovery).max(32);
  return z.object({
    password: z.string().min(1, messages.password),
    factor,
  });
}

export type DisableValues = { password: string; factor: string };
