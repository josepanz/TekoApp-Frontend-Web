'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { AdditionalBudgetsClientSection } from '@/features/budgets/components/additional-budgets-client-section';
import { BudgetComparator } from '@/features/budgets/components/budget-comparator';
import { useServiceOffersQuery } from '@/features/budgets/hooks';
import type { ServiceOfferWithProfessional } from '@/features/budgets/api';
import { useClientServiceQuery } from '../hooks';
import type { ServiceStatus } from '@/features/services/api';
import { ProfessionalTrackingCard } from '@/features/tracking/components/professional-tracking-card';
import { formatCurrency } from '@/lib/formatters';
import { ServiceContractAction } from './service-contract-action';
import { ServicePaymentSection } from './service-payment-section';

const STATUS_VARIANT: Record<
  ServiceStatus,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  PENDING: 'secondary',
  ACCEPTED: 'outline',
  IN_PROGRESS: 'default',
  COMPLETED: 'default',
  CANCELLED: 'destructive',
};

// Hub del servicio del cliente (W3b): `/mis-servicios/[id]` reúne ofertas con su comparador de
// presupuestos (pantalla 2), el contrato (3), el pago (4, 6), disputas (7) y propina/recibo (8)
// del MISMO servicio, para no esparcir el flujo en pantallas sueltas. `id` = Services.referenceId.
export function ClientServiceView({ id }: { id: string }) {
  const t = useTranslations('serviceHub');
  const {
    data: service,
    isPending,
    isError,
    refetch,
  } = useClientServiceQuery(id);

  if (isPending) {
    return <Skeleton className="h-96 max-w-4xl" />;
  }
  if (isError || !service) {
    return (
      <EmptyState
        variant="error"
        title={t('loadError')}
        action={{ label: t('retry'), onClick: () => void refetch() }}
      />
    );
  }

  const amount = service.finalAmount ?? service.totalAmount ?? undefined;

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={
          <Link href="/mis-servicios">
            <ArrowLeft />
            {t('back')}
          </Link>
        }
      />

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{service.title}</CardTitle>
            <Badge variant={STATUS_VARIANT[service.status]}>
              {t(`status.${service.status}`)}
            </Badge>
          </div>
          <CardDescription>{service.address}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          {service.description && <p>{service.description}</p>}
          {amount !== undefined && amount !== null && (
            <p>
              {t('agreedAmount')}:{' '}
              <strong>{formatCurrency(Number(amount))}</strong>
            </p>
          )}
          {service.status !== 'PENDING' && service.status !== 'CANCELLED' && (
            <p className="text-muted-foreground text-xs">{t('priceLocked')}</p>
          )}
          {service.professional && (
            <p>
              {t('professional')}:{' '}
              <strong>
                {service.professional.user.firstName}{' '}
                {service.professional.user.lastName}
              </strong>
            </p>
          )}
        </CardContent>
      </Card>

      {(service.status === 'ACCEPTED' || service.status === 'IN_PROGRESS') &&
        service.professional && (
          <ProfessionalTrackingCard
            professionalReferenceId={service.professional.referenceId}
            professionalName={`${service.professional.user.firstName} ${service.professional.user.lastName}`}
          />
        )}

      <OffersSection serviceId={id} status={service.status} />

      <AdditionalBudgetsClientSection serviceId={id} status={service.status} />

      <ServicePaymentSection serviceId={id} status={service.status} />
    </div>
  );
}

function OffersSection({
  serviceId,
  status,
}: {
  serviceId: string;
  status: ServiceStatus;
}) {
  const t = useTranslations('serviceHub.offers');
  const { data, isPending, isError, refetch } =
    useServiceOffersQuery(serviceId);

  if (isPending) {
    return <Skeleton className="h-48" />;
  }
  if (isError) {
    return (
      <EmptyState
        variant="error"
        title={t('loadError')}
        action={{ label: t('retry'), onClick: () => void refetch() }}
      />
    );
  }

  // Un servicio ya cancelado sin ofertas no necesita la sección; uno pendiente muestra el vacío.
  if (data.length === 0) {
    if (status === 'CANCELLED') return null;
    return (
      <section aria-labelledby="offers-title" className="flex flex-col gap-3">
        <h2 id="offers-title" className="text-lg font-semibold">
          {t('title')}
        </h2>
        <EmptyState title={t('empty')} description={t('emptyHint')} />
      </section>
    );
  }

  return (
    <section aria-labelledby="offers-title" className="flex flex-col gap-4">
      <h2 id="offers-title" className="text-lg font-semibold">
        {t('title')}
      </h2>
      {data.map((offer) => (
        <OfferCard
          key={offer.referenceId}
          offer={offer}
          serviceId={serviceId}
        />
      ))}
    </section>
  );
}

function OfferCard({
  offer,
  serviceId,
}: {
  offer: ServiceOfferWithProfessional;
  serviceId: string;
}) {
  const t = useTranslations('serviceHub.offers');
  const name = offer.professional?.user
    ? `${offer.professional.user.firstName} ${offer.professional.user.lastName}`
    : t('professionalFallback');

  return (
    <Card data-testid={`offer-${offer.referenceId}`}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{t('offerFrom', { name })}</CardTitle>
          <Badge
            variant={
              offer.status === 'ACCEPTED'
                ? 'default'
                : offer.status === 'PENDING'
                  ? 'secondary'
                  : 'outline'
            }
          >
            {t(`status.${offer.status}`)}
          </Badge>
        </div>
        <CardDescription>
          {offer.proposedPrice !== undefined && offer.proposedPrice !== null
            ? t('proposedPrice', {
                price: formatCurrency(Number(offer.proposedPrice)),
              })
            : t('noProposedPrice')}
          {offer.message ? ` · ${offer.message}` : ''}
        </CardDescription>
        {offer.professional && (
          <Link
            href={`/profesionales/${offer.professional.referenceId}`}
            className="text-primary w-fit text-sm underline-offset-4 hover:underline"
          >
            {t('viewProfile')}
            {offer.professional.averageRating
              ? ` · ${offer.professional.averageRating.toFixed(1)} ★`
              : ''}
          </Link>
        )}
      </CardHeader>
      <CardContent>
        <BudgetComparator
          serviceId={serviceId}
          requestId={offer.referenceId}
          canSelect={offer.status === 'PENDING'}
          renderSelectedAction={(option) => (
            <ServiceContractAction optionId={option.referenceId} />
          )}
        />
      </CardContent>
    </Card>
  );
}
