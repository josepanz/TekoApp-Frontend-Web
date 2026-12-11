'use client';

import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { DataTable } from '@/components/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatDate } from '@/lib/formatters';
import type { Dispute, DisputeStatus } from '../api';
import { useClaimDisputeMutation, useDisputesQueueQuery } from '../hooks';
import { DISPUTE_STATUS_VARIANT } from './payment-disputes-section';
import { ResolveDisputeDialog } from './resolve-dispute-dialog';

const PAGE_SIZE = 10;
const ALL = 'all';
const STATUS_OPTIONS: DisputeStatus[] = [
  'OPEN',
  'UNDER_REVIEW',
  'RESOLVED',
  'REJECTED',
  'WITHDRAWN',
];

// Cola de disputas del staff (W3b-7): tomar una disputa abierta y resolverla (con reembolso o sin).
// `/admin/disputes`, sección gateada por `disputes.adjudication:manage`.
export function DisputesQueueTable() {
  const t = useTranslations('disputes.queue');
  const tStatus = useTranslations('disputes.status');
  const tReason = useTranslations('disputes.reason');
  const locale = useAppLocale();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<DisputeStatus | undefined>(undefined);
  const { data, isPending, isError, isFetching, refetch } =
    useDisputesQueueQuery({ page, pageSize: PAGE_SIZE, status });
  const claim = useClaimDisputeMutation();
  const [toResolve, setToResolve] = useState<Dispute | null>(null);

  const columns: ColumnDef<Dispute, unknown>[] = [
    {
      id: 'payment',
      header: t('payment'),
      cell: ({ row }) => (
        <Link
          href={`/admin/payments/${row.original.paymentReferenceId}`}
          className="text-primary font-mono text-xs underline-offset-4 hover:underline"
        >
          {row.original.paymentReferenceId.slice(0, 8)}
        </Link>
      ),
    },
    {
      accessorKey: 'reason',
      header: t('reason'),
      cell: ({ row }) => tReason(row.original.reason),
    },
    {
      id: 'openedBy',
      header: t('openedBy'),
      cell: ({ row }) =>
        `${row.original.openedBy.firstName} ${row.original.openedBy.lastName}`,
    },
    {
      accessorKey: 'status',
      header: t('status'),
      cell: ({ row }) => (
        <Badge variant={DISPUTE_STATUS_VARIANT[row.original.status]}>
          {tStatus(row.original.status)}
        </Badge>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: t('date'),
      cell: ({ row }) => formatDate(row.original.createdAt, locale),
    },
    {
      id: 'actions',
      header: t('actions'),
      cell: ({ row }) => {
        const dispute = row.original;
        if (dispute.status === 'OPEN') {
          return (
            <Button
              size="sm"
              variant="outline"
              disabled={claim.isPending}
              aria-label={t('claimNamed', {
                reference: dispute.paymentReferenceId.slice(0, 8),
              })}
              onClick={() => claim.mutate(dispute.referenceId)}
            >
              {t('claim')}
            </Button>
          );
        }
        if (dispute.status === 'UNDER_REVIEW') {
          return (
            <Button
              size="sm"
              aria-label={t('resolveNamed', {
                reference: dispute.paymentReferenceId.slice(0, 8),
              })}
              onClick={() => setToResolve(dispute)}
            >
              {t('resolve')}
            </Button>
          );
        }
        return <span className="text-muted-foreground">—</span>;
      },
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Select
        value={status ?? ALL}
        onValueChange={(value) => {
          setStatus(value === ALL ? undefined : (value as DisputeStatus));
          setPage(1);
        }}
      >
        <SelectTrigger aria-label={t('filterStatus')} className="w-64">
          <SelectValue>
            {(value: string) =>
              value === ALL ? t('all') : tStatus(value as DisputeStatus)
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t('all')}</SelectItem>
          {STATUS_OPTIONS.map((option) => (
            <SelectItem key={option} value={option}>
              {tStatus(option)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <DataTable
        isLoading={isPending}
        isFetching={isFetching}
        isError={isError}
        errorMessage={t('loadError')}
        onRetry={() => void refetch()}
        isFiltered={status !== undefined}
        columns={columns}
        data={data?.data ?? []}
        emptyMessage={t('empty')}
        pagination={
          data
            ? {
                page: data.pagination.page,
                totalPages: data.pagination.totalPages,
                onPageChange: setPage,
              }
            : undefined
        }
      />

      {toResolve && (
        <ResolveDisputeDialog
          dispute={toResolve}
          onClose={() => setToResolve(null)}
        />
      )}
    </div>
  );
}
