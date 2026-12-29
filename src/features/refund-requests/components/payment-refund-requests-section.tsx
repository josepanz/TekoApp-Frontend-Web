'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PaymentStatus } from '@/features/payments/api';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatCurrency, formatDate } from '@/lib/formatters';
import {
  useCancelRefundRequestMutation,
  useMyRefundRequestsQuery,
} from '../hooks';
import { RefundRequestStatusBadge } from './refund-request-status-badge';
import { RequestRefundDialog } from './request-refund-dialog';

// Mismo criterio que el backend para aceptar una solicitud.
const REQUESTABLE_STATUSES: PaymentStatus[] = ['COMPLETED', 'PARTIAL_REFUNDED'];

export function PaymentRefundRequestsSection({
  paymentId,
  paymentStatus,
  refundableAmount,
  currencyCode,
}: {
  paymentId: string;
  paymentStatus: PaymentStatus;
  refundableAmount: number;
  currencyCode: string;
}) {
  const t = useTranslations('refundRequests.section');
  const locale = useAppLocale();
  const { data } = useMyRefundRequestsQuery();
  const cancel = useCancelRefundRequestMutation();

  if (!data) return null;
  const requests = data.data.filter((r) => r.paymentReferenceId === paymentId);
  const canRequest =
    REQUESTABLE_STATUSES.includes(paymentStatus) &&
    refundableAmount > 0 &&
    !requests.some((r) => r.status === 'PENDING');
  if (!canRequest && requests.length === 0) return null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>{t('title')}</CardTitle>
        {canRequest && (
          <RequestRefundDialog
            paymentId={paymentId}
            refundableAmount={refundableAmount}
            currencyCode={currencyCode}
          />
        )}
      </CardHeader>
      {requests.length > 0 && (
        <CardContent>
          <ul className="flex flex-col gap-3">
            {requests.map((request) => (
              <li
                key={request.referenceId}
                className="flex flex-col gap-1 rounded-lg border p-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <RefundRequestStatusBadge status={request.status} />
                  <span>
                    {request.amount === null
                      ? t('fullAmount')
                      : formatCurrency(request.amount, request.currencyCode)}
                    {' · '}
                    {formatDate(request.createdAt, locale)}
                  </span>
                </div>
                <p>{request.reason}</p>
                {request.decisionReason && (
                  <p className="text-muted-foreground">
                    {t('decision', { reason: request.decisionReason })}
                  </p>
                )}
                {request.status === 'PENDING' && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-fit"
                    disabled={cancel.isPending}
                    onClick={() => cancel.mutate(request.referenceId)}
                  >
                    {t('cancel')}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </CardContent>
      )}
    </Card>
  );
}
