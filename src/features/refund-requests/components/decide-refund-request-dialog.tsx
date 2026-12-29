'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useTranslations } from 'next-intl';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/core/api-client/errors';
import type { RefundDecision } from '../api';
import { useDecideRefundRequestMutation } from '../hooks';
import { decisionSchema, type DecisionFormValues } from '../schemas';

type ErrorKey = 'reasonShort' | 'reasonLong';

export function DecideRefundRequestDialog({
  referenceId,
  decision,
  onClose,
}: {
  referenceId: string;
  decision: RefundDecision;
  onClose: () => void;
}) {
  const t = useTranslations('refundRequests.decide');
  const tErrors = useTranslations('refundRequests.errors');
  const tCommon = useTranslations('common');
  const mutation = useDecideRefundRequestMutation(referenceId, decision);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DecisionFormValues>({
    resolver: standardSchemaResolver(decisionSchema),
    defaultValues: { decisionReason: '' },
  });

  const { error } = mutation;
  const submitError = !error
    ? null
    : error instanceof ApiError && error.status === 409
      ? tErrors('conflict')
      : error instanceof ApiError && error.status === 400
        ? tErrors('amountRejected')
        : error instanceof ApiError
          ? error.message
          : tErrors('unexpected');

  return (
    <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent>
        <form
          onSubmit={(event) =>
            void handleSubmit((values) =>
              mutation.mutate(values.decisionReason, { onSuccess: onClose }),
            )(event)
          }
          className="flex flex-col gap-4"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>{t(`${decision}Title`)}</DialogTitle>
            <DialogDescription>{t(`${decision}Description`)}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="decision-reason">{t('reason')}</Label>
            <Textarea
              id="decision-reason"
              aria-invalid={!!errors.decisionReason}
              {...register('decisionReason')}
            />
            {errors.decisionReason && (
              <p className="text-destructive-text text-xs" role="alert">
                {tErrors(errors.decisionReason.message as ErrorKey)}
              </p>
            )}
          </div>
          {submitError && (
            <p className="text-destructive-text text-sm" role="alert">
              {submitError}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {tCommon('actions.cancel')}
            </Button>
            <Button
              type="submit"
              variant={decision === 'reject' ? 'destructive' : 'default'}
              disabled={mutation.isPending}
            >
              {t(decision)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
