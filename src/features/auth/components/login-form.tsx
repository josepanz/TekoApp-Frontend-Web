'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { ApiError } from '@/core/api-client/errors';
import { getPostLoginPath } from '../api';
import { useLoginMutation } from '../hooks';
import { loginSchema, type LoginFormValues } from '../schemas';
import { CreatePasswordPrompt } from './create-password-prompt';

export function LoginForm() {
  const t = useTranslations('auth.login');
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginMutation = useLoginMutation();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: standardSchemaResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  function onSubmit(values: LoginFormValues) {
    loginMutation.mutate(values, {
      onSuccess: async () => {
        // `from` (lo agrega proxy.ts) manda; si no hay, aterriza segun el rol.
        const redirectTo = await getPostLoginPath(searchParams.get('from'));
        router.push(redirectTo);
        router.refresh();
      },
    });
  }

  // Cuenta sin contraseña: en vez de un error se ofrece el link para crearla.
  const needsPassword =
    loginMutation.error instanceof ApiError &&
    loginMutation.error.errorCode === 'REQUIRED_NEW_PASSWORD';
  const errorMessage = needsPassword
    ? null
    : resolveErrorMessage(loginMutation.error);

  function resolveErrorMessage(error: unknown): string | null {
    if (!error) return null;
    if (!(error instanceof ApiError)) return t('genericError');
    // Bloqueo temporal por intentos fallidos (429): dice cuánto esperar en vez del mensaje crudo.
    if (
      error.status === 429 &&
      error.errorCode === 'ACCOUNT_TEMPORARILY_LOCKED'
    ) {
      const seconds = error.retryAfter;
      if (seconds === undefined || seconds <= 0) return t('accountLocked');
      return seconds < 60
        ? t('accountLockedSeconds', { seconds })
        : t('accountLockedMinutes', { minutes: Math.ceil(seconds / 60) });
    }
    return error.message;
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex w-full max-w-sm flex-col gap-5"
      noValidate
    >
      {needsPassword && loginMutation.variables && (
        <CreatePasswordPrompt
          key={loginMutation.submittedAt}
          email={loginMutation.variables.email}
        />
      )}

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{errorMessage}</AlertDescription>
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
