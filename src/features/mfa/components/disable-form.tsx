'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { mfaErrorMessage } from '../errors';
import { useDisableMfaMutation } from '../hooks';
import { disableSchema, type DisableValues } from '../schemas';
import { FormError } from './form-error';

interface DisableFormProps {
  onDone: () => void;
  onCancel: () => void;
}

export function DisableForm({ onDone, onCancel }: DisableFormProps) {
  const t = useTranslations('mfa');
  const disable = useDisableMfaMutation();
  const [method, setMethod] = useState<'code' | 'recovery'>('code');
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors },
  } = useForm<DisableValues>({
    resolver: standardSchemaResolver(
      disableSchema(method, {
        password: t('errors.password'),
        code: t('errors.code'),
        recovery: t('errors.recovery'),
      }),
    ),
    defaultValues: { password: '', factor: '' },
  });

  function submit({ password, factor }: DisableValues) {
    disable.mutate(
      method === 'code'
        ? { password, code: factor }
        : { password, recoveryCode: factor },
      {
        onSuccess: () => {
          toast.success(t('disable.done'));
          onDone();
        },
      },
    );
  }

  function toggleMethod() {
    setMethod(method === 'code' ? 'recovery' : 'code');
    resetField('factor');
    disable.reset();
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(submit)(event)}
      className="flex flex-col gap-4"
      noValidate
    >
      <p className="text-muted-foreground text-sm">{t('disable.hint')}</p>
      <FormError message={mfaErrorMessage(t, disable.error)} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="disable-password">{t('password')}</Label>
        <PasswordInput
          id="disable-password"
          autoFocus
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          aria-describedby={
            errors.password ? 'disable-password-error' : undefined
          }
          {...register('password')}
        />
        {errors.password && (
          <p id="disable-password-error" className="text-destructive text-sm">
            {errors.password.message}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="disable-factor">
          {method === 'code' ? t('code') : t('recoveryCode')}
        </Label>
        <Input
          id="disable-factor"
          autoComplete={method === 'code' ? 'one-time-code' : 'off'}
          inputMode={method === 'code' ? 'numeric' : 'text'}
          maxLength={method === 'code' ? 6 : 32}
          autoCapitalize="none"
          spellCheck={false}
          className="font-mono tracking-widest"
          aria-invalid={!!errors.factor}
          aria-describedby={errors.factor ? 'disable-factor-error' : undefined}
          {...register('factor')}
        />
        {errors.factor && (
          <p id="disable-factor-error" className="text-destructive text-sm">
            {errors.factor.message}
          </p>
        )}
        <Button
          type="button"
          variant="link"
          className="self-start px-0"
          onClick={toggleMethod}
        >
          {method === 'code' ? t('useRecovery') : t('useCode')}
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          variant="destructive"
          disabled={disable.isPending}
        >
          {disable.isPending ? t('pending') : t('disable.confirm')}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          {t('cancel')}
        </Button>
      </div>
    </form>
  );
}
