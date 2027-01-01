import { z } from 'zod';
import { PASSWORD_MIN_LENGTH } from './password-rules';

export const loginSchema = z.object({
  email: z.string().min(1, 'El email es obligatorio').email('Email inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
  rememberMe: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

// Espeja OnboardingUserRequestDTO del backend (POST /onboarding, público) — ver
// TekoApp-Backend/src/api/onboarding/dtos/request/onboarding-user.request.dto.ts.
export const registerSchema = z
  .object({
    firstName: z.string().min(1, 'El nombre es obligatorio'),
    lastName: z.string().min(1, 'El apellido es obligatorio'),
    email: z.string().min(1, 'El email es obligatorio').email('Email inválido'),
    phoneNumber: z.string().min(1, 'El teléfono es obligatorio'),
    password: z
      .string()
      .min(
        PASSWORD_MIN_LENGTH,
        'La contraseña debe tener al menos 8 caracteres',
      ),
    confirmPassword: z.string().min(1, 'Confirmá tu contraseña'),
    acceptTerms: z.boolean().refine((value) => value === true, {
      message: 'Debés aceptar los términos y condiciones',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

// Mismas reglas de contraseña que el registro; los mensajes llegan traducidos.
export function newPasswordSchema(messages: {
  min: string;
  required: string;
  mismatch: string;
}) {
  return z
    .object({
      password: z.string().min(PASSWORD_MIN_LENGTH, messages.min),
      confirmPassword: z.string().min(1, messages.required),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: messages.mismatch,
      path: ['confirmPassword'],
    });
}

export type NewPasswordFormValues = z.infer<
  ReturnType<typeof newPasswordSchema>
>;

export function requestLinkSchema(messages: { email: string }) {
  return z.object({ email: z.string().email(messages.email) });
}

export type RequestLinkFormValues = z.infer<
  ReturnType<typeof requestLinkSchema>
>;

/** Segundo factor: código TOTP de 6 dígitos o código de recuperación; mensajes ya traducidos. */
export function secondFactorSchema(messages: {
  code: string;
  recovery: string;
}) {
  return {
    code: z.object({
      value: z
        .string()
        .trim()
        .regex(/^\d{6}$/, messages.code),
    }),
    recovery: z.object({
      value: z.string().trim().min(1, messages.recovery).max(32),
    }),
  };
}

export type SecondFactorFormValues = { value: string };
