'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiError } from '@/core/api-client/errors';
import { useLoginMfaMutation } from '../hooks';
import { lockoutMessage } from '../lockout-message';
import { secondFactorSchema, type SecondFactorFormValues } from '../schemas';

interface MfaLoginStepProps {
  onSuccess: () => Promise<void>;
  /** El desafío venció o se agotó: hay que repetir el paso de la contraseña. */
  onExpired: () => void;
  onBack: () => void;
}

export function MfaLoginStep({
  onSuccess,
  onExpired,
  onBack,
}: MfaLoginStepProps) {
  const [mode, setMode] = useState<'code' | 'recovery'>('code');
  const t = useTranslations('auth.mfa');
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-lg font-semibold">{t('title')}</h2>
        <p className="text-muted-foreground text-sm">
          {mode === 'code' ? t('codeHint') : t('recoveryHint')}
        </p>
      </div>
      {/* `key`: cambiar de método parte de un formulario y un error limpios. */}
      <SecondFactorForm
        key={mode}
        mode={mode}
        onSuccess={onSuccess}
        onExpired={onExpired}
      />
      <div className="flex flex-col items-center gap-1">
        <Button
          type="button"
          variant="link"
          onClick={() => setMode(mode === 'code' ? 'recovery' : 'code')}
        >
          {mode === 'code' ? t('useRecovery') : t('useCode')}
        </Button>
        <Button type="button" variant="link" onClick={onBack}>
          {t('back')}
        </Button>
      </div>
    </div>
  );
}

function SecondFactorForm({
  mode,
  onSuccess,
  onExpired,
}: {
  mode: 'code' | 'recovery';
  onSuccess: () => Promise<void>;
  onExpired: () => void;
}) {
  const t = useTranslations('auth.mfa');
  const tLogin = useTranslations('auth.login');
  const mutation = useLoginMfaMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SecondFactorFormValues>({
    resolver: standardSchemaResolver(
      secondFactorSchema({
        code: t('errors.code'),
        recovery: t('errors.recovery'),
      })[mode],
    ),
    defaultValues: { value: '' },
  });

  function onSubmit({ value }: SecondFactorFormValues) {
    mutation.mutate(
      mode === 'code' ? { code: value } : { recoveryCode: value },
      {
        onSuccess,
        onError: (error) => {
          if (
            error instanceof ApiError &&
            error.errorCode === 'MFA_CHALLENGE_EXPIRED'
          ) {
            onExpired();
          }
        },
      },
    );
  }

  function resolveErrorMessage(error: unknown): string | null {
    if (!error) return null;
    if (!(error instanceof ApiError)) return tLogin('genericError');
    if (error.errorCode === 'MFA_INVALID_CODE') return t('invalidCode');
    if (error.errorCode === 'MFA_UNAVAILABLE') return t('unavailable');
    const locked = lockoutMessage(tLogin, error);
    if (locked) return locked;
    if (error.status === 429) return t('rateLimited');
    return tLogin('genericError');
  }

  const errorMessage = resolveErrorMessage(mutation.error);
  // Tras el éxito sigue deshabilitado mientras se navega.
  const busy = mutation.isPending || mutation.isSuccess;

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-5"
      noValidate
    >
      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor="secondFactor">
          {mode === 'code' ? t('code') : t('recoveryCode')}
        </Label>
        <Input
          id="secondFactor"
          autoFocus
          autoComplete={mode === 'code' ? 'one-time-code' : 'off'}
          inputMode={mode === 'code' ? 'numeric' : 'text'}
          maxLength={mode === 'code' ? 6 : 32}
          autoCapitalize="none"
          spellCheck={false}
          className="font-mono tracking-widest"
          aria-invalid={!!errors.value}
          aria-describedby={errors.value ? 'secondFactor-error' : undefined}
          {...register('value')}
        />
        {errors.value && (
          <p id="secondFactor-error" className="text-destructive text-sm">
            {errors.value.message}
          </p>
        )}
      </div>
      <Button type="submit" disabled={busy}>
        {busy ? t('submitting') : t('submit')}
      </Button>
    </form>
  );
}
