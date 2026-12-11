'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { ArrowLeft, Check, Download, Hourglass } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/core/api-client/errors';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { ContractDetail } from '../api';
import {
  useContractPdfMutation,
  useContractQuery,
  useSignContractMutation,
} from '../hooks';

interface ContractDetailViewProps {
  id: string;
  // Lista a la que vuelve el botón (`/mis-contratos` o `/pro/contratos`).
  backHref: string;
}

type StepState = 'done' | 'current' | 'waiting';

// Quién firma ahora según el estado: el cliente primero, después el profesional.
function currentSigner(
  status: ContractDetail['status'],
): 'CLIENT' | 'PROFESSIONAL' | null {
  if (status === 'PENDING_CLIENT_SIGNATURE') return 'CLIENT';
  if (status === 'PENDING_PROFESSIONAL_SIGNATURE') return 'PROFESSIONAL';
  return null;
}

// Ver contrato, firmar en orden y descargar el PDF (W3b-3, referencia DocuSign). El paso actual se
// muestra con un stepper: 1 firma del cliente, 2 firma del profesional, 3 contrato firmado.
export function ContractDetailView({ id, backHref }: ContractDetailViewProps) {
  const t = useTranslations('myContracts.detail');
  const locale = useAppLocale();
  const {
    data: contract,
    isPending,
    isError,
    error,
    refetch,
  } = useContractQuery(id);
  const pdf = useContractPdfMutation(id);

  if (isPending) {
    return <Skeleton className="h-96 max-w-3xl" />;
  }
  if (isError || !contract) {
    const forbidden =
      error instanceof ApiError &&
      (error.status === 403 || error.status === 404);
    return (
      <EmptyState
        variant="error"
        title={forbidden ? t('forbidden') : t('loadError')}
        action={
          forbidden
            ? undefined
            : { label: t('retry'), onClick: () => void refetch() }
        }
      />
    );
  }

  const signer = currentSigner(contract.status);
  const myTurn = signer !== null && signer === contract.viewerRole;
  const steps: { key: string; label: string; state: StepState; at?: string }[] =
    [
      {
        key: 'client',
        label: t('steps.client'),
        state: contract.clientSignedAt
          ? 'done'
          : signer === 'CLIENT'
            ? 'current'
            : 'waiting',
        at: contract.clientSignedAt,
      },
      {
        key: 'professional',
        label: t('steps.professional'),
        state: contract.professionalSignedAt
          ? 'done'
          : signer === 'PROFESSIONAL'
            ? 'current'
            : 'waiting',
        at: contract.professionalSignedAt,
      },
    ];
  const snapshot = contract.contentSnapshot;

  async function downloadPdf() {
    const { url } = await pdf.mutateAsync();
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.download = 'contrato.pdf';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={
          <Link href={backHref}>
            <ArrowLeft />
            {t('back')}
          </Link>
        }
      />

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{snapshot.service.title}</CardTitle>
            <Badge
              variant={contract.status === 'SIGNED' ? 'default' : 'secondary'}
            >
              {t(`status.${contract.status}`)}
            </Badge>
            <Badge variant="outline">{t(`role.${contract.viewerRole}`)}</Badge>
          </div>
          <CardDescription>{snapshot.service.categoryName}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ol
            aria-label={t('stepsLabel')}
            className="flex flex-col gap-3 sm:flex-row sm:gap-6"
          >
            {steps.map((step, index) => (
              <li
                key={step.key}
                data-testid={`step-${step.key}`}
                data-state={step.state}
                aria-current={step.state === 'current' ? 'step' : undefined}
                className={cn(
                  'flex flex-1 items-start gap-3 rounded-lg border p-3',
                  step.state === 'current' && 'border-primary bg-primary/5',
                )}
              >
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-medium',
                    step.state === 'done' &&
                      'border-primary bg-primary text-primary-foreground',
                    step.state === 'current' && 'border-primary text-primary',
                  )}
                >
                  {step.state === 'done' ? (
                    <Check className="size-4" aria-hidden />
                  ) : step.state === 'waiting' ? (
                    <Hourglass className="size-4" aria-hidden />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="flex flex-col text-sm">
                  <span className="font-medium">{step.label}</span>
                  <span className="text-muted-foreground text-xs">
                    {step.state === 'done' && step.at
                      ? t('signedAt', { date: formatDateTime(step.at, locale) })
                      : step.state === 'current'
                        ? t('stepCurrent')
                        : t('stepWaiting')}
                  </span>
                </span>
              </li>
            ))}
          </ol>

          {contract.status === 'SIGNED' ? (
            <p className="text-sm" role="status">
              {t('allSigned')}
            </p>
          ) : myTurn ? (
            <SignForm id={id} />
          ) : signer ? (
            <p className="text-muted-foreground text-sm" role="status">
              {t('waitingOther', {
                who:
                  signer === 'CLIENT'
                    ? t('steps.client')
                    : t('steps.professional'),
              })}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('contentTitle')}</CardTitle>
          <CardDescription>{snapshot.service.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm font-medium">
            {t('chosenOption')}: {snapshot.budgetOption.label}
            {snapshot.budgetOption.estimatedHours !== undefined &&
              snapshot.budgetOption.estimatedHours !== null &&
              ` · ${t('hours', { hours: snapshot.budgetOption.estimatedHours })}`}
          </p>
          <ul className="flex flex-col divide-y text-sm">
            {snapshot.lineItems.map((line, index) => (
              <li
                key={`${line.description}-${index}`}
                className="flex items-start justify-between gap-3 py-1.5"
              >
                <span>
                  {line.catalogItemName ?? line.description}
                  <span className="text-muted-foreground block text-xs">
                    {t(`type.${line.itemType}`)} · {line.quantity} ×{' '}
                    {formatCurrency(line.unitPrice)}
                  </span>
                </span>
                <span className="font-medium">
                  {formatCurrency(line.subtotal)}
                </span>
              </li>
            ))}
          </ul>
          <p className="font-heading flex items-center justify-between text-lg font-semibold">
            <span>{t('total')}</span>
            <span>{formatCurrency(snapshot.budgetOption.totalPrice)}</span>
          </p>
          {contract.legalTermsVersion && (
            <a
              href={contract.legalTermsVersion.contentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary w-fit text-sm underline-offset-4 hover:underline"
            >
              {t('terms', { version: contract.legalTermsVersion.version })}
            </a>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          disabled={!contract.pdfAvailable || pdf.isPending}
          onClick={() => void downloadPdf()}
        >
          <Download />
          {pdf.isPending ? t('pdfPreparing') : t('pdf')}
        </Button>
        {!contract.pdfAvailable && (
          <span className="text-muted-foreground text-xs">
            {t('pdfUnavailable')}
          </span>
        )}
      </div>
    </div>
  );
}

const signSchema = z.object({
  fullName: z.string().trim().min(3, 'fullName'),
  accepted: z.boolean().refine((v) => v, 'accepted'),
});
type SignFormValues = z.infer<typeof signSchema>;

function SignForm({ id }: { id: string }) {
  const t = useTranslations('myContracts.detail.sign');
  const mutation = useSignContractMutation(id);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignFormValues>({
    resolver: standardSchemaResolver(signSchema),
    defaultValues: { fullName: '', accepted: false },
  });

  return (
    <form
      onSubmit={(event) =>
        void handleSubmit((values) => mutation.mutate(values))(event)
      }
      className="bg-muted/40 flex flex-col gap-4 rounded-lg border p-4"
      noValidate
    >
      <p className="text-sm font-medium">{t('yourTurn')}</p>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="sign-full-name">{t('fullName')}</Label>
        <Input
          id="sign-full-name"
          autoComplete="name"
          aria-invalid={!!errors.fullName}
          {...register('fullName')}
        />
        {errors.fullName && (
          <p className="text-destructive-text text-xs" role="alert">
            {t('errors.fullName')}
          </p>
        )}
      </div>
      <Controller
        control={control}
        name="accepted"
        render={({ field }) => (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Checkbox
                id="sign-accepted"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                aria-invalid={!!errors.accepted}
              />
              <Label htmlFor="sign-accepted" className="font-normal">
                {t('accept')}
              </Label>
            </div>
            {errors.accepted && (
              <p className="text-destructive-text text-xs" role="alert">
                {t('errors.accepted')}
              </p>
            )}
          </div>
        )}
      />
      <Button type="submit" className="w-fit" disabled={mutation.isPending}>
        {mutation.isPending ? t('signing') : t('submit')}
      </Button>
    </form>
  );
}
