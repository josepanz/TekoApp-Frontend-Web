'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { ArrowLeft, Star } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { DataTable } from '@/components/data-table';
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
import { cardDetailsOf, type PaymentMethod } from '../api';
import {
  useDeletePaymentMethodMutation,
  usePaymentMethodsQuery,
  useUpdatePaymentMethodMutation,
} from '../hooks';
import { PaymentMethodFormDialog } from './payment-method-form-dialog';

// Métodos de pago del cliente (W3b-5, referencia Revolut): alta, predeterminado único, baja y
// protección del último método. `/mis-pagos/metodos`, enlazado desde Mis pagos.
export function PaymentMethodsView() {
  const t = useTranslations('paymentMethods');
  const { data, isPending, isError, isFetching, refetch } =
    usePaymentMethodsQuery();
  const update = useUpdatePaymentMethodMutation();
  const remove = useDeletePaymentMethodMutation();
  const [toDelete, setToDelete] = useState<PaymentMethod | null>(null);
  const methods = data ?? [];
  const isLast = methods.length === 1;

  const columns: ColumnDef<PaymentMethod, unknown>[] = [
    {
      accessorKey: 'name',
      header: t('table.name'),
      cell: ({ row }) => (
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {row.original.name}
          {row.original.isDefault && (
            <Badge>
              <Star />
              {t('default')}
            </Badge>
          )}
        </span>
      ),
    },
    {
      accessorKey: 'type',
      header: t('table.type'),
      cell: ({ row }) => t(`type.${row.original.type as MethodType}`),
    },
    {
      id: 'details',
      header: t('table.details'),
      cell: ({ row }) => {
        const card = cardDetailsOf(row.original);
        if (!card.cardLast4) {
          return <span className="text-muted-foreground">—</span>;
        }
        const brand = card.cardBrand
          ? t(`brand.${toBrand(card.cardBrand)}`)
          : t('brand.other');
        const expires =
          card.cardExpMonth && card.cardExpYear
            ? ` · ${t('expires', {
                date: `${String(card.cardExpMonth).padStart(2, '0')}/${card.cardExpYear}`,
              })}`
            : '';
        return `${brand} •••• ${card.cardLast4}${expires}`;
      },
    },
    {
      id: 'actions',
      header: t('table.actions'),
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          {!row.original.isDefault && (
            <Button
              size="sm"
              variant="outline"
              disabled={update.isPending}
              aria-label={t('makeDefaultNamed', { name: row.original.name })}
              onClick={() =>
                update.mutate({
                  id: row.original.referenceId,
                  dto: { isDefault: true },
                })
              }
            >
              {t('makeDefault')}
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            disabled={isLast}
            title={isLast ? t('lastHint') : undefined}
            aria-label={t('deleteNamed', { name: row.original.name })}
            onClick={() => setToDelete(row.original)}
          >
            {t('delete')}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={
            <Link href="/mis-pagos">
              <ArrowLeft />
              {t('back')}
            </Link>
          }
        />
        <PaymentMethodFormDialog isFirst={methods.length === 0} />
      </div>

      <DataTable
        isLoading={isPending}
        isFetching={isFetching}
        isError={isError}
        errorMessage={t('loadError')}
        onRetry={() => void refetch()}
        columns={columns}
        data={methods}
        emptyState={{
          title: t('empty.title'),
          description: t('empty.description'),
        }}
      />
      {isLast && (
        <p className="text-muted-foreground text-xs">{t('lastHint')}</p>
      )}

      <AlertDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('confirmDelete.title', { name: toDelete?.name ?? '' })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('confirmDelete.description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('confirmDelete.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={remove.isPending}
              onClick={() => {
                if (!toDelete) return;
                remove.mutate(toDelete.referenceId, {
                  onSettled: () => setToDelete(null),
                });
              }}
            >
              {t('confirmDelete.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

type MethodType = PaymentMethod['type'];

function toBrand(brand: string): 'visa' | 'mastercard' | 'other' {
  const normalized = brand.toLowerCase();
  return normalized === 'visa' || normalized === 'mastercard'
    ? normalized
    : 'other';
}
