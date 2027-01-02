'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/data-table';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatDate } from '@/lib/formatters';
import {
  useMarkNotificationAsReadMutation,
  useNotificationsQuery,
} from '../hooks';
import type { Notification, NotificationType } from '../api';

const TYPE_VARIANT: Record<
  NotificationType,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  service_request: 'secondary',
  service_accepted: 'default',
  service_rejected: 'destructive',
  service_completed: 'default',
  service_cancelled: 'destructive',
  budget_options_ready: 'secondary',
  budget_option_selected: 'default',
  budget_additional_sent: 'secondary',
  budget_additional_answered: 'default',
  contract_created: 'secondary',
  contract_awaiting_signature: 'outline',
  contract_signed: 'default',
  payment_refunded: 'outline',
  refund_request_approved: 'default',
  refund_request_rejected: 'destructive',
  document_approved: 'default',
  document_rejected: 'destructive',
  dispute_opened: 'destructive',
  dispute_resolved: 'default',
  account_deletion_requested: 'destructive',
  account_deletion_cancelled: 'secondary',
  professional_verified: 'default',
  professional_verification_rejected: 'destructive',
  professional_suspended: 'destructive',
  payment_received: 'default',
  payment_collected: 'default',
  rating_received: 'secondary',
  promotion: 'outline',
  system: 'outline',
  document_expired: 'destructive',
};

const MESSAGE_TRUNCATE_LENGTH = 80;

function truncateMessage(message: string): string {
  return message.length > MESSAGE_TRUNCATE_LENGTH
    ? `${message.slice(0, MESSAGE_TRUNCATE_LENGTH)}…`
    : message;
}

const DEFAULT_LIMIT = 20;
const LIMIT_STEP = 20;

export function NotificationsTable() {
  const t = useTranslations('notifications');
  const locale = useAppLocale();
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const { data, isPending, isError, refetch } = useNotificationsQuery({
    limit,
  });
  const markAsReadMutation = useMarkNotificationAsReadMutation();

  const columns: ColumnDef<Notification, unknown>[] = [
    {
      accessorKey: 'title',
      header: t('table.title'),
    },
    {
      id: 'message',
      header: t('table.message'),
      cell: ({ row }) => (
        <span title={row.original.message}>
          {truncateMessage(row.original.message)}
        </span>
      ),
    },
    {
      accessorKey: 'type',
      header: t('table.type'),
      cell: ({ row }) => (
        // Un tipo que el portal todavía no conoce se muestra tal cual, sin romper la tabla.
        <Badge variant={TYPE_VARIANT[row.original.type] ?? 'outline'}>
          {row.original.type in TYPE_VARIANT
            ? t(`type.${row.original.type}`)
            : row.original.type}
        </Badge>
      ),
    },
    {
      id: 'read',
      header: t('table.read'),
      cell: ({ row }) => (
        <Badge
          variant={row.original.status === 'read' ? 'secondary' : 'default'}
        >
          {row.original.status === 'read' ? t('table.yes') : t('table.no')}
        </Badge>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: t('table.date'),
      cell: ({ row }) => formatDate(row.original.createdAt, locale),
    },
    {
      id: 'actions',
      header: t('table.actions'),
      cell: ({ row }) =>
        row.original.status !== 'read' ? (
          <Button
            size="sm"
            variant="outline"
            disabled={
              markAsReadMutation.isPending &&
              markAsReadMutation.variables === row.original.id
            }
            onClick={() => markAsReadMutation.mutate(row.original.id)}
          >
            {t('table.markAsRead')}
          </Button>
        ) : null,
    },
  ];

  if (isPending || isError) {
    return (
      <DataTable
        columns={columns}
        data={[]}
        isLoading={isPending}
        isError={isError}
        errorMessage={t('table.loadError')}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <DataTable
        columns={columns}
        data={data}
        emptyMessage={t('table.empty')}
      />

      {data.length >= limit && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setLimit((prev) => prev + LIMIT_STEP)}
          >
            {t('table.loadMore')}
          </Button>
        </div>
      )}
    </div>
  );
}
