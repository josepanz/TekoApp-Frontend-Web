'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { ApiError } from '@/core/api-client/errors';
import type { PasswordLinkKind } from '../api';
import { useLinkPasswordMutation } from '../hooks';
import { newPasswordSchema, type NewPasswordFormValues } from '../schemas';
import { useLinkToken } from '../use-link-token';
import { InvalidLink, LinkSuccess } from './link-states';

export function LinkPasswordView({ kind }: { kind: PasswordLinkKind }) {
  const t = useTranslations(`auth.links.${kind}`);
  const tForm = useTranslations('auth.links.password');
  const token = useLinkToken();
  const mutation = useLinkPasswordMutation(kind);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewPasswordFormValues>({
    resolver: standardSchemaResolver(
      newPasswordSchema({
        min: tForm('errors.min'),
        required: tForm('errors.required'),
        mismatch: tForm('errors.mismatch'),
      }),
    ),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const error = mutation.error;
  const status = error instanceof ApiError ? error.status : undefined;

  if (!token || status === 401) return <InvalidLink kind={kind} />;

  if (mutation.isSuccess) {
    return (
      <LinkSuccess
        title={tForm('success.title')}
        description={tForm('success.description')}
      />
    );
  }

  let errorMessage: string | null = null;
  if (error) {
    // El 400 trae el motivo (política de contraseñas); el resto se informa genérico.
    if (status === 400) errorMessage = error.message;
    else if (status === 429) errorMessage = tForm('errors.rateLimited');
    else errorMessage = tForm('errors.generic');
  }

  return (
    <form
      onSubmit={(event) =>
        void handleSubmit((values) => mutation.mutate({ token, ...values }))(
          event,
        )
      }
      className="flex flex-col gap-5"
      noValidate
    >
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-xl font-semibold">{t('title')}</h1>
        <p className="text-muted-foreground text-sm">{t('description')}</p>
      </div>

      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {(['password', 'confirmPassword'] as const).map((name) => (
        <div key={name} className="flex flex-col gap-2">
          <Label htmlFor={name}>{tForm(name)}</Label>
          <PasswordInput
            id={name}
            autoComplete="new-password"
            aria-invalid={!!errors[name]}
            aria-describedby={errors[name] ? `${name}-error` : undefined}
            {...register(name)}
          />
          {errors[name] && (
            <p id={`${name}-error`} className="text-destructive text-sm">
              {errors[name].message}
            </p>
          )}
        </div>
      ))}

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? tForm('submitting') : tForm('submit')}
      </Button>
    </form>
  );
}
