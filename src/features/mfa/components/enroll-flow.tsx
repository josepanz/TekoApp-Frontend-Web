'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { ApiError } from '@/core/api-client/errors';
import type { MfaEnrollment } from '../api';
import { mfaErrorMessage } from '../errors';
import { useConfirmMfaMutation, useEnrollMfaMutation } from '../hooks';
import { passwordSchema, type PasswordValues } from '../schemas';
import { FormError } from './form-error';
import { TotpCodeForm } from './totp-code-form';

interface EnrollFlowProps {
  onEnabled: (recoveryCodes: string[]) => void;
  onCancel: () => void;
}

/** Alta: contraseña → QR (dibujado en el navegador) y clave manual → primer código. */
export function EnrollFlow({ onEnabled, onCancel }: EnrollFlowProps) {
  const t = useTranslations('mfa');
  const enroll = useEnrollMfaMutation();
  const confirm = useConfirmMfaMutation();
  const [enrollment, setEnrollment] = useState<MfaEnrollment | null>(null);
  const [expired, setExpired] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: standardSchemaResolver(
      passwordSchema({ password: t('errors.password') }),
    ),
    defaultValues: { password: '' },
  });

  function start({ password }: PasswordValues) {
    setExpired(false);
    enroll.mutate(password, {
      onSuccess: (data) => {
        setEnrollment(data);
        reset();
        enroll.reset();
      },
    });
  }

  function verify(code: string) {
    confirm.mutate(code, {
      onSuccess: ({ recoveryCodes }) => onEnabled(recoveryCodes),
      onError: (error) => {
        // El alta pendiente ya no existe: hay que generar otra clave.
        if (
          error instanceof ApiError &&
          error.errorCode === 'MFA_NOT_PENDING'
        ) {
          setEnrollment(null);
          setExpired(true);
          confirm.reset();
        }
      },
    });
  }

  async function copySecret(secret: string) {
    try {
      await navigator.clipboard.writeText(secret);
      toast.success(t('enroll.secretCopied'));
    } catch {
      toast.error(t('errors.copy'));
    }
  }

  if (!enrollment) {
    return (
      <form
        onSubmit={(event) => void handleSubmit(start)(event)}
        className="flex flex-col gap-4"
        noValidate
      >
        <p className="text-muted-foreground text-sm">
          {t('enroll.passwordHint')}
        </p>
        <FormError
          message={
            expired ? t('errors.notPending') : mfaErrorMessage(t, enroll.error)
          }
        />
        <div className="flex flex-col gap-2">
          <Label htmlFor="mfa-password">{t('password')}</Label>
          <PasswordInput
            id="mfa-password"
            autoFocus
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={
              errors.password ? 'mfa-password-error' : undefined
            }
            {...register('password')}
          />
          {errors.password && (
            <p id="mfa-password-error" className="text-destructive text-sm">
              {errors.password.message}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={enroll.isPending}>
            {enroll.isPending ? t('pending') : t('enroll.continue')}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            {t('cancel')}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm">{t('enroll.scanHint')}</p>
      {/* Fondo blanco propio (lo pinta el SVG) para que la cámara lo lea también en tema oscuro. */}
      <QRCodeSVG
        value={enrollment.otpauthUri}
        size={192}
        marginSize={4}
        title={t('enroll.qrAlt')}
        className="self-center rounded-lg border"
      />
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground text-sm">
          {t('enroll.manualHint')}
        </p>
        <div className="flex items-center gap-2">
          <code
            data-testid="mfa-secret"
            className="bg-muted min-w-0 flex-1 rounded-md px-3 py-2 font-mono text-sm break-all"
          >
            {enrollment.secret}
          </code>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t('enroll.copySecret')}
            onClick={() => void copySecret(enrollment.secret)}
          >
            <Copy aria-hidden="true" />
          </Button>
        </div>
      </div>
      <TotpCodeForm
        submitLabel={t('enroll.confirm')}
        pending={confirm.isPending}
        error={mfaErrorMessage(t, confirm.error)}
        onSubmit={verify}
        onCancel={onCancel}
      />
    </div>
  );
}
