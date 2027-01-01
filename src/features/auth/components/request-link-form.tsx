'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { AccountLinkKind } from '../api';
import { CaptchaField } from '../captcha/captcha-field';
import { captchaErrorKey } from '../captcha/errors';
import { useCaptcha } from '../captcha/use-captcha';
import { useRequestLinkMutation } from '../hooks';
import { requestLinkSchema, type RequestLinkFormValues } from '../schemas';

// Pide un link nuevo. La confirmación es la misma exista o no la cuenta.
export function RequestLinkForm({
  kind,
  submitLabel,
}: {
  kind: AccountLinkKind;
  submitLabel?: string;
}) {
  const t = useTranslations('auth.links.request');
  const tCaptcha = useTranslations('auth.captcha');
  const captcha = useCaptcha(kind === 'reset' ? 'reset' : 'email');
  const mutation = useRequestLinkMutation(kind);
  const captchaKey = captchaErrorKey(mutation.error);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestLinkFormValues>({
    resolver: standardSchemaResolver(
      requestLinkSchema({ email: t('invalidEmail') }),
    ),
    defaultValues: { email: '' },
  });

  if (mutation.isSuccess) {
    return (
      <p role="status" className="text-sm">
        {t('sent')}
      </p>
    );
  }

  return (
    <form
      onSubmit={(event) =>
        void handleSubmit(({ email }) =>
          mutation.mutate(
            { email, captchaToken: captcha.takeToken() },
            { onSettled: captcha.reset },
          ),
        )(event)
      }
      className="flex flex-col gap-4 text-left"
      noValidate
    >
      {mutation.isError && (
        <Alert variant="destructive">
          <AlertDescription>
            {captchaKey ? tCaptcha(captchaKey) : t('error')}
          </AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">{t('email')}</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          {...register('email')}
        />
        {errors.email && (
          <p id="email-error" className="text-destructive text-sm">
            {errors.email.message}
          </p>
        )}
      </div>
      <CaptchaField captcha={captcha} />
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? t('submitting') : (submitLabel ?? t('submit'))}
      </Button>
    </form>
  );
}
