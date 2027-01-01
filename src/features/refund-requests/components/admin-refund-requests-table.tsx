'use client';

import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { DataTable } from '@/components/data-table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUrlParam } from '@/hooks/use-url-param';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatCurrency, formatDate } from '@/lib/formatters';
import {
  REFUND_REQUEST_STATUSES,
  type AdminRefundRequest,
  type RefundRequestStatus,
} from '../api';
import { useAdminRefundRequestsQuery } from '../hooks';
import { RefundRequestStatusBadge } from './refund-request-status-badge';

const PAGE_SIZE = 10;
const ALL = 'all';

// Solicitudes de reembolso (staff). `/admin/refund-requests`, sección gateada por
// `payments.refund:manage`.
export function AdminRefundRequestsTable() {
  const t = useTranslations('refundRequests.admin');
  const tStatus = useTranslations('refundRequests.status');
  const locale = useAppLocale();
  const [page, setPage] = useState(1);
  // El estado vive en la URL (`?status=PENDING`); un valor desconocido equivale a "todos".
  const [statusParam, setStatusParam] = useUrlParam('status');
  const status = REFUND_REQUEST_STATUSES.find((s) => s === statusParam);
  const [pagedStatus, setPagedStatus] = useState(status);
  if (status !== pagedStatus) {
    setPagedStatus(status);
    setPage(1);
  }
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const invalidRange = !!startDate && !!endDate && endDate < startDate;
  const { data, isPending, isError, isFetching, refetch } =
    useAdminRefundRequestsQuery(
      {
        page,
        pageSize: PAGE_SIZE,
        status,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      },
      !invalidRange,
    );

  const columns: ColumnDef<AdminRefundRequest, unknown>[] = [
    {
      id: 'requestedBy',
      header: t('requestedBy'),
      cell: ({ row }) =>
        `${row.original.requestedBy.firstName} ${row.original.requestedBy.lastName}`,
    },
    {
      accessorKey: 'amount',
      header: t('amount'),
      cell: ({ row }) =>
        row.original.amount === null
          ? t('fullAmount')
          : formatCurrency(row.original.amount, row.original.currencyCode),
    },
    {
      accessorKey: 'status',
      header: t('status'),
      cell: ({ row }) => (
        <RefundRequestStatusBadge status={row.original.status} />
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
      cell: ({ row }) => (
        <Link
          href={`/admin/refund-requests/${row.original.referenceId}`}
          className="text-primary text-sm underline-offset-4 hover:underline"
        >
          {t('view')}
        </Link>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <Select
          value={status ?? ALL}
          onValueChange={(value) => {
            setStatusParam(value === ALL ? null : value);
          }}
        >
          <SelectTrigger aria-label={t('status')} className="w-56">
            <SelectValue>
              {(value: string) =>
                value === ALL
                  ? t('allStatuses')
                  : tStatus(value as RefundRequestStatus)
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('allStatuses')}</SelectItem>
            {REFUND_REQUEST_STATUSES.map((option) => (
              <SelectItem key={option} value={option}>
                {tStatus(option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="refund-requests-from">{t('from')}</Label>
          <Input
            id="refund-requests-from"
            type="date"
            value={startDate}
            onChange={(event) => {
              setStartDate(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="refund-requests-to">{t('to')}</Label>
          <Input
            id="refund-requests-to"
            type="date"
            value={endDate}
            aria-invalid={invalidRange}
            onChange={(event) => {
              setEndDate(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>
      {invalidRange && (
        <p className="text-destructive-text text-xs" role="alert">
          {t('invalidRange')}
        </p>
      )}

      <DataTable
        isLoading={isPending && !invalidRange}
        isFetching={isFetching}
        isError={isError}
        errorMessage={t('loadError')}
        onRetry={() => void refetch()}
        isFiltered={!!(status || startDate || endDate)}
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
    </div>
  );
}
