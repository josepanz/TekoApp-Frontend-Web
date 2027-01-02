'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/core/api-client/errors';
import { useMyProfessionalProfileQuery } from '@/features/professional-profile/hooks';
import { useClientServiceQuery } from '@/features/my-services/hooks';
import { useCreateOfferMutation } from '../hooks';
import { offerFormSchema, type OfferFormValues } from '../schemas';
import { BudgetBuilder } from './budget-builder';

// Ubicación (W3b-1): `/pro/solicitudes/[serviceId]/presupuesto`, enlazada desde cada fila de
// "Solicitudes" ("Presupuestar"). Sin `?request=` primero se crea la oferta (POST /requests);
// con `?request=<referenceId de la oferta>` se arma el presupuesto multi-opción.
export function ProBudgetScreen({
  serviceId,
  requestId,
}: {
  serviceId: string;
  requestId?: string;
}) {
  const t = useTranslations('budgets.builder');
  const {
    data: service,
    isPending,
    isError,
    refetch,
  } = useClientServiceQuery(serviceId);
  const { data: professional } = useMyProfessionalProfileQuery();

  if (isPending) {
    return <Skeleton className="h-96" />;
  }
  if (isError || !service) {
    return (
      <EmptyState
        variant="error"
        title={t('serviceLoadError')}
        action={{ label: t('retry'), onClick: () => void refetch() }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={
          <Link href="/pro/solicitudes">
            <ArrowLeft />
            {t('back')}
          </Link>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>{service.title}</CardTitle>
          <CardDescription>
            {service.address}
            {/* En el marketplace la dirección llega reducida a barrio/ciudad. */}
            {service.isLocationApproximate ? ` · ${t('approximateArea')}` : ''}
          </CardDescription>
        </CardHeader>
        {service.description && (
          <CardContent className="text-sm">{service.description}</CardContent>
        )}
      </Card>

      {requestId ? (
        <BudgetBuilder
          serviceId={serviceId}
          requestId={requestId}
          categoryReferenceId={professional?.category.referenceId}
        />
      ) : (
        <OfferStep serviceId={serviceId} />
      )}
    </div>
  );
}

function OfferStep({ serviceId }: { serviceId: string }) {
  const t = useTranslations('budgets.builder.offer');
  const router = useRouter();
  const mutation = useCreateOfferMutation(serviceId);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OfferFormValues>({
    resolver: standardSchemaResolver(offerFormSchema),
  });

  function onSubmit(values: OfferFormValues) {
    mutation.mutate(
      {
        proposedPrice: values.proposedPrice,
        message: values.message || undefined,
      },
      {
        onSuccess: (offer) =>
          router.replace(
            `/pro/solicitudes/${serviceId}/presupuesto?request=${offer.referenceId}`,
          ),
      },
    );
  }

  const conflict =
    mutation.error instanceof ApiError && mutation.error.status === 409;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => void handleSubmit(onSubmit)(event)}
          className="flex max-w-lg flex-col gap-4"
          noValidate
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="offer-price">{t('price')}</Label>
            <Input
              id="offer-price"
              type="number"
              min={0}
              aria-invalid={!!errors.proposedPrice}
              {...register('proposedPrice', {
                setValueAs: (value: string) =>
                  value === '' || value === undefined || value === null
                    ? undefined
                    : Number(value),
              })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="offer-message">{t('message')}</Label>
            <Textarea id="offer-message" {...register('message')} />
          </div>
          {conflict && (
            <p className="text-destructive-text text-sm" role="alert">
              {t('alreadyOffered')}
            </p>
          )}
          <Button type="submit" className="w-fit" disabled={mutation.isPending}>
            {mutation.isPending ? t('submitting') : t('submit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
