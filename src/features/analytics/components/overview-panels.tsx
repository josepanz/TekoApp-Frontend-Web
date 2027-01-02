'use client';

import type { UseQueryResult } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { canAccessAdminSection } from '@/core/auth/permissions';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { useDisputesQueueQuery } from '@/features/disputes/hooks';
import { usePendingManualRefundsQuery } from '@/features/manual-refunds/hooks';
import { usePaymentsQuery } from '@/features/payments/hooks';
import { useAdminProfessionalDocumentsQueueQuery } from '@/features/professional-documents/hooks';
import { useAdminPortfolioQueueQuery } from '@/features/professional-portfolio/hooks';
import { useServicesQuery } from '@/features/services/hooks';

const RECENT_LIMIT = 5;

// Panel inferior del dashboard (UI-WEB-010): accesos a las colas de revisión con contador y
// actividad reciente. Solo endpoints que ya existen; cada bloque aparece únicamente si el usuario
// tiene el permiso de la sección a la que enlaza (si no, el endpoint respondería 403).
export function OverviewPanels({
  permissions,
}: {
  permissions: readonly string[];
}) {
  const t = useTranslations('analytics.overview');
  const can = (section: Parameters<typeof canAccessAdminSection>[1]) =>
    canAccessAdminSection(permissions, section);

  const hasQueues =
    can('professionalDocuments') ||
    can('professionalPortfolio') ||
    can('payments') ||
    can('disputes');

  return (
    <div className="flex flex-col gap-6">
      {hasQueues && (
        <section
          aria-labelledby="overview-queues"
          className="flex flex-col gap-3"
        >
          <h2
            id="overview-queues"
            className="font-heading text-lg font-semibold"
          >
            {t('queuesTitle')}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {can('professionalDocuments') && <DocumentsQueueLink />}
            {can('professionalPortfolio') && <PortfolioQueueLink />}
            {can('payments') && <ManualRefundsQueueLink />}
            {can('disputes') && <DisputesQueueLink />}
          </div>
        </section>
      )}

      <section
        aria-labelledby="overview-recent"
        className="flex flex-col gap-3"
      >
        <h2 id="overview-recent" className="font-heading text-lg font-semibold">
          {t('recentTitle')}
        </h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {can('payments') && <RecentPayments />}
          <RecentServices />
        </div>
      </section>
    </div>
  );
}

function QueueLink({
  href,
  label,
  query,
  count,
}: {
  href: string;
  label: string;
  query: Pick<UseQueryResult, 'isPending' | 'isError'>;
  count: number | undefined;
}) {
  const t = useTranslations('analytics.overview');
  return (
    <Link
      href={href}
      className="hover:bg-muted focus-visible:ring-ring/50 flex items-center justify-between gap-3 rounded-xl border p-4 transition-colors outline-none focus-visible:ring-3"
    >
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-muted-foreground text-sm">{label}</span>
        {query.isPending ? (
          <Skeleton className="h-6 w-16" />
        ) : query.isError ? (
          <span className="text-muted-foreground text-sm">
            {t('queueUnavailable')}
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <span className="font-heading text-2xl font-semibold tabular-nums">
              {count}
            </span>
            <span className="text-muted-foreground text-xs">
              {t('queueCount')}
            </span>
          </span>
        )}
      </span>
      <ChevronRight
        aria-hidden
        className="text-muted-foreground size-4 shrink-0"
      />
    </Link>
  );
}

function DocumentsQueueLink() {
  const t = useTranslations('analytics.overview.queues');
  const query = useAdminProfessionalDocumentsQueueQuery({
    page: 1,
    pageSize: 1,
    status: 'PENDING',
  });
  return (
    <QueueLink
      href="/admin/professional-documents"
      label={t('documents')}
      query={query}
      count={query.data?.pagination.total}
    />
  );
}

function PortfolioQueueLink() {
  const t = useTranslations('analytics.overview.queues');
  const query = useAdminPortfolioQueueQuery({
    page: 1,
    pageSize: 1,
    status: 'PENDING',
  });
  return (
    <QueueLink
      href="/admin/professional-portfolio"
      label={t('portfolio')}
      query={query}
      count={query.data?.pagination.total}
    />
  );
}

function ManualRefundsQueueLink() {
  const t = useTranslations('analytics.overview.queues');
  const query = usePendingManualRefundsQuery();
  return (
    <QueueLink
      href="/admin/payments/manual-refunds"
      label={t('manualRefunds')}
      query={query}
      count={query.data?.length}
    />
  );
}

function DisputesQueueLink() {
  const t = useTranslations('analytics.overview.queues');
  const query = useDisputesQueueQuery({ page: 1, pageSize: 1, status: 'OPEN' });
  return (
    <QueueLink
      href="/admin/disputes"
      label={t('disputes')}
      query={query}
      count={query.data?.pagination.total}
    />
  );
}

function ActivityCard({
  title,
  href,
  query,
  empty,
  children,
}: {
  title: string;
  href: string;
  query: Pick<UseQueryResult, 'isPending' | 'isError' | 'refetch'>;
  empty: boolean;
  children: ReactNode;
}) {
  const t = useTranslations('analytics.overview');
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle className="text-base">{title}</CardTitle>
        <Link
          href={href}
          className="text-primary text-sm underline-offset-4 hover:underline"
        >
          {t('viewAll')}
        </Link>
      </CardHeader>
      <CardContent>
        {query.isPending ? (
          <Skeleton className="h-32" />
        ) : query.isError ? (
          <EmptyState
            variant="error"
            className="py-6"
            title={t('recentError')}
            action={{ label: t('retry'), onClick: () => void query.refetch() }}
          />
        ) : empty ? (
          <EmptyState className="py-6" title={t('recentEmpty')} />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}

function RecentPayments() {
  const t = useTranslations('analytics.overview');
  const tStatus = useTranslations('payments.status');
  const locale = useAppLocale();
  const query = usePaymentsQuery();
  const rows = [...(query.data ?? [])]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, RECENT_LIMIT);
  return (
    <ActivityCard
      title={t('recentPayments')}
      href="/admin/payments"
      query={query}
      empty={rows.length === 0}
    >
      <ul className="flex flex-col divide-y">
        {rows.map((payment) => (
          <li key={payment.referenceId}>
            <Link
              href={`/admin/payments/${payment.referenceId}`}
              className="hover:bg-muted flex items-center justify-between gap-3 rounded-md px-1 py-2"
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">
                  {formatCurrency(payment.totalAmount, payment.currencyCode)}
                </span>
                <span className="text-muted-foreground truncate text-xs">
                  {formatDate(payment.createdAt, locale)}
                </span>
              </span>
              <Badge variant="outline">{tStatus(payment.status)}</Badge>
            </Link>
          </li>
        ))}
      </ul>
    </ActivityCard>
  );
}

function RecentServices() {
  const t = useTranslations('analytics.overview');
  const tStatus = useTranslations('myServices.status');
  const locale = useAppLocale();
  const query = useServicesQuery({ page: 1, pageSize: RECENT_LIMIT });
  const rows = query.data?.data ?? [];
  return (
    <ActivityCard
      title={t('recentServices')}
      href="/admin/services"
      query={query}
      empty={rows.length === 0}
    >
      <ul className="flex flex-col divide-y">
        {rows.map((service) => (
          <li key={service.referenceId}>
            <Link
              href={`/admin/services/${service.referenceId}`}
              className="hover:bg-muted flex items-center justify-between gap-3 rounded-md px-1 py-2"
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">
                  {service.title}
                </span>
                <span className="text-muted-foreground truncate text-xs">
                  {formatDate(service.createdAt, locale)}
                </span>
              </span>
              <Badge variant="outline">{tStatus(service.status)}</Badge>
            </Link>
          </li>
        ))}
      </ul>
    </ActivityCard>
  );
}
