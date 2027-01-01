'use client';

import { ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatCurrency, formatDateTime } from '@/lib/formatters';
import type { Payment } from '../api';
import { usePaymentDetailQuery } from '../hooks';
import { TipCard } from './tip-card';

const RECEIPT_STATUSES = new Set([
  'COMPLETED',
  'PAID',
  'REFUNDED',
  'PARTIAL_REFUNDED',
]);

// Recibo del pago (W3b-8): comprobante imprimible/guardable como PDF con el desglose completo
// (monto, comisión, propina, reembolsos) y los datos de la operación. `/mis-pagos/[id]/recibo`.
export function PaymentReceipt({ id }: { id: string }) {
  const t = useTranslations('receipt');
  const tMethod = useTranslations('paymentMethods.type');
  const locale = useAppLocale();
  const {
    data: payment,
    isPending,
    isError,
    refetch,
  } = usePaymentDetailQuery(id, { inline: true });

  if (isPending) return <Skeleton className="h-96 max-w-2xl" />;
  if (isError || !payment) {
    return (
      <EmptyState
        variant="error"
        title={t('loadError')}
        action={{ label: t('retry'), onClick: () => void refetch() }}
      />
    );
  }

  const issued = RECEIPT_STATUSES.has(payment.status);
  const currency = payment.currencyCode;
  const refunded = Number(
    (payment.refundDetails as { refundedAmount?: number } | undefined)
      ?.refundedAmount ?? 0,
  );
  const details = (payment.paymentDetails ?? {}) as {
    authorizationCode?: string;
  };
  const lines: { key: string; label: string; value: number }[] = [
    { key: 'amount', label: t('amount'), value: payment.amount },
    { key: 'platformFee', label: t('platformFee'), value: payment.platformFee },
    { key: 'fee', label: t('fee'), value: payment.fee },
    { key: 'tax', label: t('tax'), value: payment.tax },
  ].filter((line) => line.key === 'amount' || Number(line.value) > 0);

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={
            <Link href={`/mis-pagos/${id}`}>
              <ArrowLeft />
              {t('back')}
            </Link>
          }
        />
        {issued && (
          <Button variant="outline" onClick={() => window.print()}>
            <Printer />
            {t('print')}
          </Button>
        )}
      </div>

      {!issued ? (
        <EmptyState
          title={t('notIssued.title')}
          description={t('notIssued.description')}
        />
      ) : (
        <Card data-testid="receipt">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{t('title')}</CardTitle>
              <Badge>{t(`status.${payment.status as ReceiptStatus}`)}</Badge>
            </div>
            <p className="text-muted-foreground text-sm">
              {t('reference', { reference: payment.transactionId })}
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">{t('paidAt')}</dt>
              <dd>
                {payment.paidAt
                  ? formatDateTime(payment.paidAt, locale)
                  : formatDateTime(payment.createdAt, locale)}
              </dd>
              <dt className="text-muted-foreground">{t('method')}</dt>
              <dd>{tMethod(payment.paymentMethod)}</dd>
              {payment.externalTransactionId && (
                <>
                  <dt className="text-muted-foreground">{t('operation')}</dt>
                  <dd>{payment.externalTransactionId}</dd>
                </>
              )}
              {details.authorizationCode && (
                <>
                  <dt className="text-muted-foreground">
                    {t('authorization')}
                  </dt>
                  <dd>{details.authorizationCode}</dd>
                </>
              )}
            </dl>

            <dl className="flex flex-col gap-1 border-t pt-3 text-sm">
              {lines.map((line) => (
                <div key={line.key} className="flex justify-between">
                  <dt>{line.label}</dt>
                  <dd>{formatCurrency(Number(line.value), currency)}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t pt-2 font-medium">
                <dt>{t('total')}</dt>
                <dd className="font-heading text-xl font-semibold">
                  {formatCurrency(payment.totalAmount, currency)}
                </dd>
              </div>
              {payment.tip && (
                <div className="flex justify-between">
                  <dt>{t('tip')}</dt>
                  <dd>
                    {formatCurrency(
                      payment.tip.amount,
                      payment.tip.currencyCode,
                    )}
                  </dd>
                </div>
              )}
              {refunded > 0 && (
                <div className="flex justify-between">
                  <dt>{t('refunded')}</dt>
                  <dd>−{formatCurrency(refunded, currency)}</dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>
      )}

      <div className="print:hidden">
        <TipCard payment={payment as Payment} />
      </div>
    </div>
  );
}

type ReceiptStatus = 'COMPLETED' | 'PAID' | 'REFUNDED' | 'PARTIAL_REFUNDED';
