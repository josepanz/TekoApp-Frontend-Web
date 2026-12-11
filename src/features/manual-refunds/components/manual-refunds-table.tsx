'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { DataTable } from '@/components/data-table';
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
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import type { PendingManualRefund } from '../api';
import {
  useConfirmManualRefundMutation,
  usePendingManualRefundsQuery,
} from '../hooks';

// Cola de reembolsos manuales (W3b-7, staff): los que el proveedor no pudo ejecutar (parcial en
// Dinelco, fuera de la ventana de 24 h, 2º reembolso) quedan PENDING_MANUAL hasta que staff hace la
// transferencia y la confirma con una nota auditada. `/admin/payments/manual-refunds`.
export function ManualRefundsTable() {
  const t = useTranslations('manualRefunds');
  const locale = useAppLocale();
  const { data, isPending, isError, isFetching, refetch } =
    usePendingManualRefundsQuery();
  const [toConfirm, setToConfirm] = useState<PendingManualRefund | null>(null);

  const columns: ColumnDef<PendingManualRefund, unknown>[] = [
    {
      id: 'payment',
      header: t('table.payment'),
      cell: ({ row }) => (
        <Link
          href={`/admin/payments/${row.original.paymentId}`}
          className="text-primary font-mono text-xs underline-offset-4 hover:underline"
        >
          {row.original.paymentId.slice(0, 8)}
        </Link>
      ),
    },
    {
      accessorKey: 'amount',
      header: t('table.amount'),
      cell: ({ row }) => formatCurrency(row.original.amount),
    },
    {
      accessorKey: 'refundReason',
      header: t('table.reason'),
      cell: ({ row }) =>
        row.original.refundReason ?? (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: 'createdAt',
      header: t('table.date'),
      cell: ({ row }) => formatDateTime(row.original.createdAt, locale),
    },
    {
      id: 'actions',
      header: t('table.actions'),
      cell: ({ row }) => (
        <Button
          size="sm"
          aria-label={t('confirmNamed', {
            reference: row.original.paymentId.slice(0, 8),
          })}
          onClick={() => setToConfirm(row.original)}
        >
          {t('confirm')}
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={
          <Link href="/admin/payments">
            <ArrowLeft />
            {t('back')}
          </Link>
        }
      />
      <DataTable
        isLoading={isPending}
        isFetching={isFetching}
        isError={isError}
        errorMessage={t('table.loadError')}
        onRetry={() => void refetch()}
        columns={columns}
        data={data ?? []}
        emptyState={{
          title: t('table.empty'),
          description: t('table.emptyHint'),
        }}
      />
      {toConfirm && (
        <ConfirmDialog refund={toConfirm} onClose={() => setToConfirm(null)} />
      )}
    </div>
  );
}

const noteSchema = z.object({
  note: z.string().trim().min(5, 'noteShort').max(1000, 'noteLong'),
});

function ConfirmDialog({
  refund,
  onClose,
}: {
  refund: PendingManualRefund;
  onClose: () => void;
}) {
  const t = useTranslations('manualRefunds.dialog');
  const tCommon = useTranslations('common');
  const mutation = useConfirmManualRefundMutation(
    refund.paymentId,
    refund.transactionId,
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof noteSchema>>({
    resolver: standardSchemaResolver(noteSchema),
    defaultValues: { note: '' },
  });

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
            <DialogDescription>
              {t('description', { amount: formatCurrency(refund.amount) })}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="manual-refund-note">{t('note')}</Label>
            <Textarea
              id="manual-refund-note"
              placeholder={t('notePlaceholder')}
              aria-invalid={!!errors.note}
              {...register('note')}
            />
            {errors.note?.message && (
              <p className="text-destructive-text text-xs" role="alert">
                {t(`errors.${errors.note.message as 'noteShort' | 'noteLong'}`)}
              </p>
            )}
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
