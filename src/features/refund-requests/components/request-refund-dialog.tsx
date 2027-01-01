'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/textarea';
import { formatCurrency } from '@/lib/formatters';
import { useCreateRefundRequestMutation } from '../hooks';
import {
  buildRefundRequestSchema,
  type RefundRequestFormValues,
} from '../schemas';

type ErrorKey =
  'reasonShort' | 'reasonLong' | 'amountInvalid' | 'amountExceeds';

interface Props {
  paymentId: string;
  refundableAmount: number;
  currencyCode: string;
}

export function RequestRefundDialog(props: Props) {
  const t = useTranslations('refundRequests.request');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        {t('trigger')}
      </Button>
      {open && <RequestForm {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function RequestForm({
  paymentId,
  refundableAmount,
  currencyCode,
  onClose,
}: Props & { onClose: () => void }) {
  const t = useTranslations('refundRequests.request');
  const tErrors = useTranslations('refundRequests.errors');
  const tCommon = useTranslations('common');
  const schema = useMemo(
    () => buildRefundRequestSchema(refundableAmount),
    [refundableAmount],
  );
  const mutation = useCreateRefundRequestMutation(paymentId);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RefundRequestFormValues>({
    resolver: standardSchemaResolver(schema),
    defaultValues: { reason: '', amount: undefined },
  });
  const max = formatCurrency(refundableAmount, currencyCode);
  const error = (message?: string) =>
    message ? (
      <p className="text-destructive-text text-xs" role="alert">
        {tErrors(message as ErrorKey, { max })}
      </p>
    ) : null;

  return (
    <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent>
        <form
          onSubmit={(event) =>
            void handleSubmit((values) =>
              mutation.mutate(values, { onSuccess: onClose }),
            )(event)
          }
          className="flex flex-col gap-4"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>{t('title')}</DialogTitle>
            <DialogDescription>{t('description', { max })}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="refund-reason">{t('reason')}</Label>
            <Textarea
              id="refund-reason"
              aria-invalid={!!errors.reason}
              {...register('reason')}
            />
            {error(errors.reason?.message)}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="refund-amount">{t('amount')}</Label>
            <Input
              id="refund-amount"
              type="number"
              min={1}
              aria-invalid={!!errors.amount}
              {...register('amount', {
                setValueAs: (value: string) =>
                  value === '' || value == null ? undefined : Number(value),
              })}
            />
            {error(errors.amount?.message)}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {tCommon('actions.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {t('submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
