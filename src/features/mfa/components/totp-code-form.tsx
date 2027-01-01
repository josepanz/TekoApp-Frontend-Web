'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { totpSchema, type TotpValues } from '../schemas';
import { FormError } from './form-error';

interface TotpCodeFormProps {
  submitLabel: string;
  pending: boolean;
  error: string | null;
  onSubmit: (code: string) => void;
  onCancel: () => void;
}

/** Pide el código de 6 dígitos de la app (confirmar el alta y regenerar códigos). */
export function TotpCodeForm({
  submitLabel,
  pending,
  error,
  onSubmit,
  onCancel,
}: TotpCodeFormProps) {
  const t = useTranslations('mfa');
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TotpValues>({
    resolver: standardSchemaResolver(totpSchema({ code: t('errors.code') })),
    defaultValues: { code: '' },
  });

  return (
    <form
      onSubmit={(event) =>
        void handleSubmit(({ code }) => onSubmit(code))(event)
      }
      className="flex flex-col gap-4"
      noValidate
    >
      <FormError message={error} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="totp">{t('code')}</Label>
        <Input
          id="totp"
          autoFocus
          autoComplete="one-time-code"
          inputMode="numeric"
          maxLength={6}
          className="max-w-40 font-mono tracking-widest"
          aria-invalid={!!errors.code}
          aria-describedby={errors.code ? 'totp-error' : undefined}
          {...register('code')}
        />
        {errors.code && (
          <p id="totp-error" className="text-destructive text-sm">
            {errors.code.message}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? t('pending') : submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          {t('cancel')}
        </Button>
      </div>
    </form>
  );
}
