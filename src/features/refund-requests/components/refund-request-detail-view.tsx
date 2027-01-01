'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import type { RefundDecision } from '../api';
import { useAdminRefundRequestQuery } from '../hooks';
import { DecideRefundRequestDialog } from './decide-refund-request-dialog';
import { RefundRequestStatusBadge } from './refund-request-status-badge';

export function RefundRequestDetailView({
  referenceId,
}: {
  referenceId: string;
}) {
  const t = useTranslations('refundRequests.detail');
  const tPaymentStatus = useTranslations('myPayments.status');
  const locale = useAppLocale();
  const { data, isPending, isError, refetch } =
    useAdminRefundRequestQuery(referenceId);
  const [decision, setDecision] = useState<RefundDecision | null>(null);

  if (isPending) return <Skeleton className="h-96 max-w-2xl" />;
  if (isError || !data) {
    return (
      <EmptyState
        variant="error"
        title={t('loadError')}
        action={{ label: t('retry'), onClick: () => void refetch() }}
      />
    );
  }

  const money = (value: number) => formatCurrency(value, data.currencyCode);
  const rows: [string, ReactNode][] = [
    [
      t('requestedBy'),
      `${data.requestedBy.firstName} ${data.requestedBy.lastName}`,
    ],
    [t('createdAt'), formatDateTime(data.createdAt, locale)],
    [t('amount'), data.amount === null ? t('fullAmount') : money(data.amount)],
    [t('paymentTotal'), money(data.paymentTotalAmount)],
    [t('refundable'), money(data.refundableAmount)],
    [t('paymentStatus'), tPaymentStatus(data.paymentStatus)],
    [t('reason'), data.reason],
  ];
  if (data.decisionReason) {
    rows.push([t('decisionReason'), data.decisionReason]);
  }
  if (data.decidedAt) {
    rows.push([t('decidedAt'), formatDateTime(data.decidedAt, locale)]);
  }
  if (data.decidedBy) rows.push([t('decidedBy'), data.decidedBy]);
  if (data.refundTransactionRef) {
    rows.push([t('transaction'), data.refundTransactionRef]);
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={
          <Link href="/admin/refund-requests">
            <ArrowLeft />
            {t('back')}
          </Link>
        }
      />
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <CardTitle>{t('title')}</CardTitle>
          <RefundRequestStatusBadge status={data.status} />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Link
            href={`/admin/payments/${data.paymentReferenceId}`}
            className="text-primary w-fit text-sm underline-offset-4 hover:underline"
          >
            {t('viewPayment')}
          </Link>
          {data.status === 'PENDING' && (
            <div className="flex gap-2">
              <Button onClick={() => setDecision('approve')}>
                {t('approve')}
              </Button>
              <Button
                variant="destructive"
                onClick={() => setDecision('reject')}
              >
                {t('reject')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      {decision && (
        <DecideRefundRequestDialog
          referenceId={referenceId}
          decision={decision}
          onClose={() => setDecision(null)}
        />
      )}
    </div>
  );
}
