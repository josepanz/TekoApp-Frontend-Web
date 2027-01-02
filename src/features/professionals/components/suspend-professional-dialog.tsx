'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { applyApiFieldErrors } from '@/core/api-client/form-errors';
import { useSuspendProfessionalMutation } from '../hooks';
import {
  suspendProfessionalSchema,
  type SuspendProfessionalFormValues,
} from '../schemas';
import type { Professional } from '../api';

const SUSPEND_FIELDS = ['reason'] as const;

interface SuspendProfessionalDialogProps {
  professional: Professional;
}

export function SuspendProfessionalDialog({
  professional,
}: SuspendProfessionalDialogProps) {
  const t = useTranslations('professionals.suspend');
  const [open, setOpen] = useState(false);
  const suspendMutation = useSuspendProfessionalMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<SuspendProfessionalFormValues>({
    resolver: standardSchemaResolver(suspendProfessionalSchema),
    defaultValues: { reason: '' },
  });

  function onSubmit(values: SuspendProfessionalFormValues) {
    suspendMutation.mutate(
      { referenceId: professional.referenceId, dto: { reason: values.reason } },
      {
        onSuccess: () => {
          setOpen(false);
          reset();
        },
        onError: (error) =>
          applyApiFieldErrors(error, setError, SUSPEND_FIELDS),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" variant="destructive">
            {t('trigger')}
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(event) => void handleSubmit(onSubmit)(event)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="reason">{t('reason')}</Label>
            <Textarea
              id="reason"
              aria-invalid={!!errors.reason}
              aria-required
              {...register('reason')}
            />
            {errors.reason && (
              <p className="text-destructive text-sm">
                {errors.reason.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="submit"
              variant="destructive"
              disabled={suspendMutation.isPending}
            >
              {suspendMutation.isPending ? t('submitting') : t('submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
