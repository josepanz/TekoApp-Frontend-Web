'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { ApiError } from '@/core/api-client/errors';
import { getPostLoginPath } from '../api';
import { CaptchaField } from '../captcha/captcha-field';
import { captchaErrorKey } from '../captcha/errors';
import { lockoutMessage } from '../lockout-message';
import { useCaptcha } from '../captcha/use-captcha';
import { useLoginMutation } from '../hooks';
import { loginSchema, type LoginFormValues } from '../schemas';
import { MfaLoginStep } from './mfa-login-step';

export function LoginForm() {
  const t = useTranslations('auth.login');
  const tMfa = useTranslations('auth.mfa');
  const tCaptcha = useTranslations('auth.captcha');
  const captcha = useCaptcha('login');
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginMutation = useLoginMutation();
  const [step, setStep] = useState<'password' | 'mfa'>('password');
  const [challengeExpired, setChallengeExpired] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    resetField,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: standardSchemaResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  // `from` (lo agrega proxy.ts) manda; si no hay, aterriza segun el rol.
  async function enter() {
    const redirectTo = await getPostLoginPath(searchParams.get('from'));
    router.push(redirectTo);
    router.refresh();
  }

  function onSubmit(values: LoginFormValues) {
    setChallengeExpired(false);
    loginMutation.mutate(
      { values, captchaToken: captcha.takeToken() },
      {
        // El token es de un solo uso: cada intento necesita otro.
        onSettled: captcha.reset,
        onSuccess: async (result) => {
          if (!result.mfaRequired) return enter();
          // La contraseña no queda en el formulario ni en la mutación mientras se pide el código.
          resetField('password');
          loginMutation.reset();
          setStep('mfa');
        },
      },
    );
  }

  const errorMessage = resolveErrorMessage(loginMutation.error);

  function resolveErrorMessage(error: unknown): string | null {
    if (!error) return null;
    if (!(error instanceof ApiError)) return t('genericError');
    const captchaKey = captchaErrorKey(error);
    if (captchaKey) return tCaptcha(captchaKey);
    // Mismo texto para cuenta inexistente, clave incorrecta, correo sin confirmar o cuenta sin
    // contraseña: en los dos últimos casos el backend envía el link correspondiente.
    if (error.status === 401 && error.errorCode === 'INVALID_CREDENTIALS') {
      return t('invalidCredentials');
    }
    const locked = lockoutMessage(t, error);
    if (locked) return locked;
    return error.message;
  }

  if (step === 'mfa') {
    return (
      <MfaLoginStep
        onSuccess={enter}
        onBack={() => setStep('password')}
        onExpired={() => {
          setChallengeExpired(true);
          setStep('password');
        }}
      />
    );
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex w-full max-w-sm flex-col gap-5"
      noValidate
    >
      {(errorMessage || challengeExpired) && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{errorMessage ?? tMfa('expired')}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">{t('email')}</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register('email')}
        />
        {errors.email && (
          <p className="text-destructive text-sm">{errors.email.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">{t('password')}</Label>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register('password')}
        />
        {errors.password && (
          <p className="text-destructive text-sm">{errors.password.message}</p>
        )}
        <Link
          href="/auth/forgot-password"
          className="text-primary self-end text-sm underline"
        >
          {t('forgotPassword')}
        </Link>
      </div>

      <Controller
        control={control}
        name="rememberMe"
        render={({ field }) => (
          <div className="flex items-center gap-2">
            <Checkbox
              id="rememberMe"
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked)}
            />
            <Label htmlFor="rememberMe" className="font-normal">
              {t('rememberMe')}
            </Label>
          </div>
        )}
      />

      <CaptchaField captcha={captcha} />

      <Button type="submit" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? t('submitting') : t('submit')}
      </Button>

      <p className="text-muted-foreground text-center text-sm">
        {t('noAccount')}{' '}
        <Link href="/register" className="text-primary underline">
          {t('signUp')}
        </Link>
      </p>
    </form>
  );
}
