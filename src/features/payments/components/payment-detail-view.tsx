'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  formatCurrency,
  formatDate,
  formatShortReference,
} from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { useAppLocale } from '@/i18n/use-app-locale';
import { useSessionScopeQuery } from '@/core/auth/hooks';
import { hasAnyPermission, PERMISSIONS } from '@/core/auth/permissions';
import { useServiceDetailQuery } from '@/features/services/hooks';
import { usePaymentDetailQuery } from '../hooks';
import type { PaymentStatus } from '../api';
import { CancelPaymentDialog } from './cancel-payment-dialog';
import { RefundPaymentDialog } from './refund-payment-dialog';
import { REFUNDABLE_STATUSES, getRefundableBalance } from '../refund';

const STATUS_VARIANT: Record<
  PaymentStatus,
  'default' | 'secondary' | 'destructive' | 'success'
> = {
  PENDING: 'secondary',
  PROCESSING: 'secondary',
  PAID: 'success',
  COMPLETED: 'success',
  REFUNDED: 'secondary',
  PARTIAL_REFUNDED: 'secondary',
  FAILED: 'destructive',
  CANCELLED: 'destructive',
};

const CANCELLABLE_STATUSES: PaymentStatus[] = ['PENDING', 'PROCESSING'];

// Claves de `payments.provider.*` (mismo conjunto que el enum del backend).
const PROVIDER_KEYS = [
  'STRIPE',
  'BANCARD',
  'INFONET',
  'PAYPAL',
  'MERCADO_PAGO',
  'RAPIPAGO',
  'PAGOFACIL',
  'CASH',
  'DINELCO',
  'BEPSA',
] as const;
type ProviderKey = (typeof PROVIDER_KEYS)[number];

function isProviderKey(value: string): value is ProviderKey {
  return (PROVIDER_KEYS as readonly string[]).includes(value);
}

// Gate client-side por permiso (`payments.audit:read`/`admin:all`) — mismo patrón que
// `service-progress-section.tsx`: no pedimos el detalle si el permiso no está asignado.
export function PaymentDetailView({ id }: { id: string }) {
  const { data: scope } = useSessionScopeQuery();
  const canView = hasAnyPermission(
    (scope?.permissions ?? []).map((permission) => permission.name),
    [PERMISSIONS.PAYMENTS.AUDIT_VIEW, PERMISSIONS.ADMIN.ALL],
  );

  if (!canView) {
    return null;
  }

  return <PaymentDetailViewContent id={id} />;
}

interface TimelineEvent {
  key: string;
  label: string;
  at?: string;
  detail?: string;
  tone: 'default' | 'success' | 'destructive';
}

// Fila de una description list. `emphasized` = el total, a todo el ancho y más grande.
function DescriptionRow({
  label,
  children,
  emphasized = false,
}: {
  label: string;
  children: ReactNode;
  emphasized?: boolean;
}) {
  return (
    <div
      className={
        emphasized
          ? 'col-span-2 flex items-baseline justify-between gap-4 border-t pt-3'
          : 'flex flex-col gap-0.5'
      }
    >
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd
        className={
          emphasized
            ? 'font-heading text-2xl font-semibold'
            : 'text-sm font-medium break-words'
        }
      >
        {children}
      </dd>
    </div>
  );
}

function PartyLink({
  label,
  name,
  href,
  fallbackId,
}: {
  label: string;
  name?: string;
  href?: string;
  fallbackId: string | null;
}) {
  return (
    <span>
      {label}:{' '}
      {name && href ? (
        <Link
          href={href}
          className="text-primary underline-offset-4 hover:underline"
        >
          {name}
        </Link>
      ) : (
        formatShortReference(fallbackId)
      )}
    </span>
  );
}

function PaymentDetailViewContent({ id }: { id: string }) {
  const t = useTranslations('payments');
  const locale = useAppLocale();
  const { data: payment, isPending, isError } = usePaymentDetailQuery(id);
  // El pago solo expone ids numéricos de las partes; el servicio sí trae sus nombres. Si no se
  // puede resolver (error o sin permiso sobre servicios) se cae al "#id" de siempre.
  const { data: service } = useServiceDetailQuery(payment?.serviceId ?? '', {
    enabled: !!payment?.serviceId,
  });

  if (isPending) {
    return <Skeleton className="h-96 max-w-2xl" />;
  }

  if (isError || !payment) {
    return <p className="text-muted-foreground">{t('detail.loadError')}</p>;
  }

  const money = (value: number) => formatCurrency(value, payment.currencyCode);
  const customer = service?.users;
  const professional = service?.professional;

  // La pasarela real (`gatewayProvider`, p. ej. DINELCO) manda sobre `paymentProvider`, que puede
  // ser el proveedor lógico que pidió el cliente.
  const providerRaw = payment.gatewayProvider ?? payment.paymentProvider;
  const providerKey = providerRaw.toUpperCase();
  const providerLabel = isProviderKey(providerKey)
    ? t(`provider.${providerKey}`)
    : providerRaw;

  const events: TimelineEvent[] = [
    {
      key: 'created',
      label: t('detail.event.created'),
      at: payment.createdAt,
      tone: 'default',
    },
  ];
  if (payment.processedAt) {
    events.push({
      key: 'processed',
      label: t('detail.event.processed'),
      at: payment.processedAt,
      tone: 'default',
    });
  }
  if (payment.paidAt) {
    events.push({
      key: 'paid',
      label: t('detail.event.paid'),
      at: payment.paidAt,
      tone: 'success',
    });
  }
  if (payment.failedAt) {
    events.push({
      key: 'failed',
      label: t('detail.event.failed'),
      at: payment.failedAt,
      detail: payment.failureReason,
      tone: 'destructive',
    });
  }
  if (payment.tip) {
    events.push({
      key: 'tip',
      label: t('detail.event.tip'),
      at: payment.tip.createdAt,
      detail: formatCurrency(payment.tip.amount, payment.tip.currencyCode),
      tone: 'success',
    });
  }
  events.sort((a, b) => (a.at ?? '').localeCompare(b.at ?? ''));
  if (payment.refund) {
    // El reembolso no trae fecha propia: va al final, sin hora.
    events.push({
      key: 'refund',
      label: t('detail.event.refund', {
        status: t(`detail.refundStatus.${payment.refund.status}`),
        amount: money(payment.refund.amount),
      }),
      detail: [
        t(`detail.refundMethod.${payment.refund.method}`),
        payment.refund.reason,
      ]
        .filter(Boolean)
        .join(' · '),
      tone: 'default',
    });
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={
          <Link href="/admin/payments">
            <ArrowLeft />
            {t('detail.back')}
          </Link>
        }
      />

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle>
              {t('detail.title', { reference: payment.transactionId })}
            </CardTitle>
            <p className="text-muted-foreground flex flex-wrap gap-x-3 text-sm">
              <PartyLink
                label={t('detail.customerLabel')}
                name={
                  customer
                    ? `${customer.firstName} ${customer.lastName}`
                    : undefined
                }
                href={
                  customer ? `/admin/users/${customer.referenceId}` : undefined
                }
                fallbackId={payment.userReferenceId}
              />
              <PartyLink
                label={t('detail.professionalLabel')}
                name={
                  professional
                    ? `${professional.user.firstName} ${professional.user.lastName}`
                    : undefined
                }
                href={
                  professional
                    ? `/admin/professionals/${professional.referenceId}`
                    : undefined
                }
                fallbackId={payment.professionalReferenceId}
              />
            </p>
          </div>
          <div className="flex gap-2">
            {REFUNDABLE_STATUSES.includes(payment.status) && (
              <RefundPaymentDialog
                paymentId={payment.referenceId}
                amount={getRefundableBalance(payment)}
              />
            )}
            {CANCELLABLE_STATUSES.includes(payment.status) && (
              <CancelPaymentDialog paymentId={payment.referenceId} />
            )}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={STATUS_VARIANT[payment.status]}>
              {t(`status.${payment.status}`)}
            </Badge>
            <Badge variant="outline">
              {t(`method.${payment.paymentMethod}`)}
            </Badge>
            <Badge variant="outline">{providerLabel}</Badge>
            {payment.isRecurring && (
              <Badge variant="outline">{t('detail.recurring')}</Badge>
            )}
          </div>

          <section
            aria-labelledby="payment-amounts"
            className="flex flex-col gap-3"
          >
            <h2 id="payment-amounts" className="text-sm font-semibold">
              {t('detail.amountsTitle')}
            </h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
              <DescriptionRow label={t('detail.amountLabel')}>
                {money(payment.amount)}
              </DescriptionRow>
              <DescriptionRow label={t('detail.feeLabel')}>
                {money(payment.fee)}
              </DescriptionRow>
              <DescriptionRow label={t('detail.taxLabel')}>
                {money(payment.tax)}
              </DescriptionRow>
              <DescriptionRow label={t('detail.platformFeeLabel')}>
                {money(payment.platformFee)}
              </DescriptionRow>
              {payment.professionalNetAmount !== undefined && (
                <DescriptionRow label={t('detail.professionalNetAmountLabel')}>
                  {money(payment.professionalNetAmount)}
                </DescriptionRow>
              )}
              {payment.tip && (
                <DescriptionRow label={t('detail.tipLabel')}>
                  {formatCurrency(payment.tip.amount, payment.tip.currencyCode)}
                </DescriptionRow>
              )}
              <DescriptionRow label={t('detail.totalLabel')} emphasized>
                {money(payment.totalAmount)}
              </DescriptionRow>
            </dl>
          </section>

          <section
            aria-labelledby="payment-ids"
            className="flex flex-col gap-3"
          >
            <h2 id="payment-ids" className="text-sm font-semibold">
              {t('detail.identifiersTitle')}
            </h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
              <DescriptionRow label={t('detail.transactionIdLabel')}>
                {payment.transactionId}
              </DescriptionRow>
              {payment.externalTransactionId && (
                <DescriptionRow label={t('detail.externalTransactionIdLabel')}>
                  {payment.externalTransactionId}
                </DescriptionRow>
              )}
              <DescriptionRow label={t('detail.serviceLabel')}>
                <Link
                  href={`/admin/services/${payment.serviceId}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {service?.title ?? `#${payment.serviceId}`}
                </Link>
              </DescriptionRow>
            </dl>
          </section>

          {payment.description && (
            <p className="text-muted-foreground text-sm">
              {payment.description}
            </p>
          )}

          <section
            aria-labelledby="payment-timeline"
            className="flex flex-col gap-3"
          >
            <h2 id="payment-timeline" className="text-sm font-semibold">
              {t('detail.timelineTitle')}
            </h2>
            <ol className="border-border relative ms-2 flex flex-col gap-4 border-s ps-5">
              {events.map((event) => (
                <li key={event.key} className="relative">
                  <span
                    aria-hidden
                    className={cn(
                      'ring-background absolute -start-[1.65rem] top-1.5 size-2.5 rounded-full ring-4',
                      event.tone === 'success' && 'bg-success',
                      event.tone === 'destructive' && 'bg-destructive',
                      event.tone === 'default' && 'bg-muted-foreground',
                    )}
                  />
                  <p className="text-sm font-medium">{event.label}</p>
                  {event.at && (
                    <p className="text-muted-foreground text-xs">
                      {formatDate(event.at, locale)}
                    </p>
                  )}
                  {event.detail && (
                    <p className="text-muted-foreground text-xs">
                      {event.detail}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </section>

          {payment.failureReason && !payment.failedAt && (
            <p className="text-destructive text-sm">
              {t('detail.failureReasonLabel')}: {payment.failureReason}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
