'use client';

import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { DataTable } from '@/components/data-table';
import { Badge } from '@/components/ui/badge';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatDate } from '@/lib/formatters';
import type { ContractStatus, ContractSummary } from '../api';
import { useMyContractsQuery } from '../hooks';

const STATUS_VARIANT: Record<
  ContractStatus,
  'default' | 'secondary' | 'destructive'
> = {
  DRAFT: 'secondary',
  PENDING_CLIENT_SIGNATURE: 'secondary',
  PENDING_PROFESSIONAL_SIGNATURE: 'secondary',
  SIGNED: 'default',
  CANCELLED: 'destructive',
};

// Contratos propios de quien mira (cliente o profesional): `basePath` es `/mis-contratos` o
// `/pro/contratos` y define a dónde lleva "Ver contrato".
export function MyContractsTable({ basePath }: { basePath: string }) {
  const t = useTranslations('myContracts');
  const locale = useAppLocale();
  const { data, isPending, isError, isFetching, refetch } =
    useMyContractsQuery();

  const columns: ColumnDef<ContractSummary, unknown>[] = [
    {
      accessorKey: 'serviceTitle',
      header: t('table.service'),
      cell: ({ row }) => (
        <Link
          href={`${basePath}/${row.original.referenceId}`}
          className="text-primary font-medium underline-offset-4 hover:underline"
        >
          {row.original.serviceTitle}
        </Link>
      ),
    },
    {
      accessorKey: 'status',
      header: t('table.status'),
      cell: ({ row }) => (
        <Badge variant={STATUS_VARIANT[row.original.status]}>
          {t(`detail.status.${row.original.status}`)}
        </Badge>
      ),
    },
    {
      id: 'pdf',
      header: t('table.pdf'),
      cell: ({ row }) =>
        row.original.pdfAvailable ? (
          <Badge variant="secondary">{t('table.pdfAvailable')}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: 'createdAt',
      header: t('table.date'),
      cell: ({ row }) => formatDate(row.original.createdAt, locale),
    },
  ];

  return (
    <DataTable
      isLoading={isPending}
      isFetching={isFetching}
      isError={isError}
      errorMessage={t('table.loadError')}
      onRetry={() => void refetch()}
      columns={columns}
      data={data ?? []}
      emptyMessage={t('table.empty')}
    />
  );
}
