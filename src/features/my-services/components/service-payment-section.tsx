'use client';

import { CreditCard, Lock } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TipCard } from '@/features/payments/components/tip-card';
import { useMyPaymentsQuery } from '@/features/payments/hooks';
import type { ServiceStatus } from '@/features/services/api';

const PAID = new Set(['COMPLETED', 'PAID', 'REFUNDED', 'PARTIAL_REFUNDED']);

// Sección de pago del hub del servicio: bloqueada hasta que el servicio esté COMPLETED, después
// lleva al checkout embebido (`/pagar`) o al recibo si ya está pagado.
export function ServicePaymentSection({
  serviceId,
  status,
}: {
  serviceId: string;
  status: ServiceStatus;
}) {
  const t = useTranslations('serviceHub.payment');
  const { data: payments, isPending } = useMyPaymentsQuery();

  if (status === 'CANCELLED') return null;
  if (isPending) return <Skeleton className="h-24" />;

  const mine = (payments ?? []).filter((p) => p.serviceId === serviceId);
  const paid = mine.find((p) => PAID.has(p.status));
  const pending = mine.find((p) => p.status === 'PENDING');

  return (
    <section aria-labelledby="payment-title" className="flex flex-col gap-3">
      <h2 id="payment-title" className="text-lg font-semibold">
        {t('title')}
      </h2>
      <Card data-testid="service-payment-card">
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          {paid ? (
            <>
              <span className="flex items-center gap-2 text-sm">
                <Badge>{t('paid')}</Badge>
                {t('paidHint')}
              </span>
              <Button
                variant="outline"
                nativeButton={false}
                render={
                  <Link href={`/mis-pagos/${paid.referenceId}`}>
                    {t('receipt')}
                  </Link>
                }
              />
            </>
          ) : status !== 'COMPLETED' ? (
            <span
              className="text-muted-foreground flex items-center gap-2 text-sm"
              role="status"
            >
              <Lock className="size-4" aria-hidden />
              {t('locked')}
            </span>
          ) : (
            <>
              <span className="text-sm">
                {pending ? t('pendingHint') : t('readyHint')}
              </span>
              <Button
                nativeButton={false}
                render={
                  <Link href={`/mis-servicios/${serviceId}/pagar`}>
                    <CreditCard />
                    {pending ? t('continue') : t('pay')}
                  </Link>
                }
              />
            </>
          )}
        </CardContent>
      </Card>
      {paid && <TipCard payment={paid} />}
    </section>
  );
}
