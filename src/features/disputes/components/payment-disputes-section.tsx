'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { ShieldAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import type { Dispute, DisputeStatus } from '../api';
import {
  useOpenDisputeMutation,
  usePaymentDisputesQuery,
  useWithdrawDisputeMutation,
} from '../hooks';
import {
  DISPUTE_REASONS,
  openDisputeSchema,
  type OpenDisputeFormValues,
} from '../schemas';

export const DISPUTE_STATUS_VARIANT: Record<
  DisputeStatus,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  OPEN: 'secondary',
  UNDER_REVIEW: 'outline',
  RESOLVED: 'default',
  REJECTED: 'destructive',
  WITHDRAWN: 'outline',
};

// Solo un pago ya cobrado se puede disputar (mismo criterio que el backend).
const DISPUTABLE = new Set(['COMPLETED', 'PARTIAL_REFUNDED']);
const ACTIVE = new Set<DisputeStatus>(['OPEN', 'UNDER_REVIEW']);

// Disputas de un pago, para el cliente (W3b-7, referencia Stripe Disputes): abrir, seguimiento y
// retirar mientras siga OPEN. Vive en `/mis-pagos/[id]`.
export function PaymentDisputesSection({
  paymentId,
  paymentStatus,
}: {
  paymentId: string;
  paymentStatus: string;
}) {
  const t = useTranslations('disputes');
  const locale = useAppLocale();
  const { data, isPending, isError, refetch } =
    usePaymentDisputesQuery(paymentId);
  const withdraw = useWithdrawDisputeMutation(paymentId);
  const [openForm, setOpenForm] = useState(false);
  const [toWithdraw, setToWithdraw] = useState<Dispute | null>(null);

  const hasActive = (data ?? []).some((d) => ACTIVE.has(d.status));
  const canOpen = DISPUTABLE.has(paymentStatus) && !hasActive;
  const disputes = data ?? [];

  return (
    <section aria-labelledby="disputes-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="disputes-title" className="text-lg font-semibold">
          {t('title')}
        </h2>
        {canOpen && (
          <Button variant="outline" onClick={() => setOpenForm(true)}>
            <ShieldAlert />
            {t('open')}
          </Button>
        )}
      </div>

      {isPending ? (
        <Skeleton className="h-24" />
      ) : isError ? (
        <EmptyState
          variant="error"
          title={t('loadError')}
          action={{ label: t('retry'), onClick: () => void refetch() }}
        />
      ) : disputes.length === 0 ? (
        <EmptyState
          title={t('empty.title')}
          description={
            DISPUTABLE.has(paymentStatus)
              ? t('empty.description')
              : t('empty.notDisputable')
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {disputes.map((dispute) => (
            <li key={dispute.referenceId}>
              <Card data-testid={`dispute-${dispute.status}`}>
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>{t(`reason.${dispute.reason}`)}</CardTitle>
                    <Badge variant={DISPUTE_STATUS_VARIANT[dispute.status]}>
                      {t(`status.${dispute.status}`)}
                    </Badge>
                  </div>
                  <CardDescription>
                    {t('openedAt', {
                      date: formatDateTime(dispute.createdAt, locale),
                    })}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-2 text-sm">
                  <p>{dispute.description}</p>
                  {dispute.adjudicatedBy &&
                    dispute.status === 'UNDER_REVIEW' && (
                      <p className="text-muted-foreground" role="status">
                        {t('underReviewBy', {
                          name: `${dispute.adjudicatedBy.firstName} ${dispute.adjudicatedBy.lastName}`,
                        })}
                      </p>
                    )}
                  {dispute.resolution && (
                    <div className="bg-muted/40 rounded-lg border p-3">
                      <p className="font-medium">
                        {t('resolution.title')}:{' '}
                        {t(`resolution.${dispute.resolution}`)}
                      </p>
                      {dispute.refundAmount ? (
                        <p>
                          {t('refundAmount', {
                            amount: formatCurrency(dispute.refundAmount),
                          })}
                        </p>
                      ) : null}
                      {dispute.resolutionNotes && (
                        <p className="text-muted-foreground">
                          {dispute.resolutionNotes}
                        </p>
                      )}
                    </div>
                  )}
                  {dispute.status === 'OPEN' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-fit"
                      onClick={() => setToWithdraw(dispute)}
                    >
                      {t('withdraw')}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <OpenDisputeDialog
        paymentId={paymentId}
        open={openForm}
        onOpenChange={setOpenForm}
      />

      <AlertDialog
        open={toWithdraw !== null}
        onOpenChange={(open) => !open && setToWithdraw(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('withdrawConfirm.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('withdrawConfirm.description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('withdrawConfirm.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={withdraw.isPending}
              onClick={() => {
                if (!toWithdraw) return;
                withdraw.mutate(toWithdraw.referenceId, {
                  onSettled: () => setToWithdraw(null),
                });
              }}
            >
              {t('withdrawConfirm.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function OpenDisputeDialog({
  paymentId,
  open,
  onOpenChange,
}: {
  paymentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations('disputes');
  const tCommon = useTranslations('common');
  const mutation = useOpenDisputeMutation(paymentId);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OpenDisputeFormValues>({
    resolver: standardSchemaResolver(openDisputeSchema),
    defaultValues: { reason: 'POOR_SERVICE_QUALITY', description: '' },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next: boolean) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DialogContent>
        <form
          onSubmit={(event) =>
            void handleSubmit((values) =>
              mutation.mutate(values, {
                onSuccess: () => {
                  onOpenChange(false);
                  reset();
                },
              }),
            )(event)
          }
          className="flex flex-col gap-4"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>{t('form.title')}</DialogTitle>
            <DialogDescription>{t('form.description')}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dispute-reason">{t('form.reason')}</Label>
            <Controller
              control={control}
              name="reason"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) =>
                    field.onChange(value as OpenDisputeFormValues['reason'])
                  }
                >
                  <SelectTrigger id="dispute-reason" className="w-full">
                    <SelectValue>
                      {(value: OpenDisputeFormValues['reason']) =>
                        t(`reason.${value}`)
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {DISPUTE_REASONS.map((reason) => (
                      <SelectItem key={reason} value={reason}>
                        {t(`reason.${reason}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dispute-description">
              {t('form.description_label')}
            </Label>
            <Textarea
              id="dispute-description"
              aria-invalid={!!errors.description}
              {...register('description')}
            />
            {errors.description?.message && (
              <p className="text-destructive-text text-xs" role="alert">
                {t(
                  `errors.${errors.description.message as 'descriptionShort' | 'descriptionLong'}`,
                )}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {tCommon('actions.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? t('form.submitting') : t('form.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
