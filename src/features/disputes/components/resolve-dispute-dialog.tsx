'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { usePaymentDetailQuery } from '@/features/payments/hooks';
import { formatCurrency } from '@/lib/formatters';
import type { Dispute } from '../api';
import { useResolveDisputeMutation } from '../hooks';
import {
  DISPUTE_RESOLUTIONS,
  buildResolveDisputeSchema,
  type ResolveDisputeFormValues,
} from '../schemas';

type ErrorKey = 'notesShort' | 'descriptionLong' | 'refundAmount';

// Resolver una disputa (staff): el reembolso, si lo hay, no puede superar lo cobrado. Con
// FULL/PARTIAL_REFUND el backend ejecuta el reembolso en la misma transacción.
export function ResolveDisputeDialog({
  dispute,
  onClose,
}: {
  dispute: Dispute;
  onClose: () => void;
}) {
  const t = useTranslations('disputes.resolve');
  const tRes = useTranslations('disputes.resolution');
  const tCommon = useTranslations('common');
  const { data: payment } = usePaymentDetailQuery(dispute.paymentReferenceId, {
    inline: true,
  });
  const maxRefund = payment
    ? Number(payment.totalAmount)
    : Number.MAX_SAFE_INTEGER;
  const schema = useMemo(
    () => buildResolveDisputeSchema(maxRefund),
    [maxRefund],
  );
  const mutation = useResolveDisputeMutation(dispute.referenceId);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResolveDisputeFormValues>({
    resolver: standardSchemaResolver(schema),
    defaultValues: {
      resolution: 'PARTIAL_REFUND',
      resolutionNotes: '',
      refundAmount: undefined,
    },
  });
  const resolution = useWatch({ control, name: 'resolution' });
  const refunds =
    resolution === 'FULL_REFUND' || resolution === 'PARTIAL_REFUND';
  const err = (message?: string) =>
    message ? (
      <p className="text-destructive-text text-xs" role="alert">
        {t(`errors.${message as ErrorKey}`, {
          max: formatCurrency(
            maxRefund === Number.MAX_SAFE_INTEGER ? 0 : maxRefund,
          ),
        })}
      </p>
    ) : null;

  return (
    <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent>
        <form
          onSubmit={(event) =>
            void handleSubmit((values) =>
              mutation.mutate(
                {
                  resolution: values.resolution,
                  resolutionNotes: values.resolutionNotes,
                  refundAmount: refunds ? values.refundAmount : undefined,
                },
                { onSuccess: onClose },
              ),
            )(event)
          }
          className="flex flex-col gap-4"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>{t('title')}</DialogTitle>
            <DialogDescription>
              {payment
                ? t('description', {
                    total: formatCurrency(payment.totalAmount),
                  })
                : t('descriptionNoPayment')}
            </DialogDescription>
          </DialogHeader>
          <p className="bg-muted/40 rounded-lg border p-3 text-sm">
            {dispute.description}
          </p>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="resolve-resolution">{t('resolution')}</Label>
            <Controller
              control={control}
              name="resolution"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) =>
                    field.onChange(
                      value as ResolveDisputeFormValues['resolution'],
                    )
                  }
                >
                  <SelectTrigger id="resolve-resolution" className="w-full">
                    <SelectValue>
                      {(value: ResolveDisputeFormValues['resolution']) =>
                        tRes(value)
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {DISPUTE_RESOLUTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {tRes(option)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          {refunds && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="resolve-amount">{t('refundAmount')}</Label>
              <Input
                id="resolve-amount"
                type="number"
                min={1}
                aria-invalid={!!errors.refundAmount}
                {...register('refundAmount', {
                  setValueAs: (value: string) =>
                    value === '' || value == null ? undefined : Number(value),
                })}
              />
              {err(errors.refundAmount?.message)}
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="resolve-notes">{t('notes')}</Label>
            <Textarea
              id="resolve-notes"
              aria-invalid={!!errors.resolutionNotes}
              {...register('resolutionNotes')}
            />
            {err(errors.resolutionNotes?.message)}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {tCommon('actions.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? t('submitting') : t('submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
