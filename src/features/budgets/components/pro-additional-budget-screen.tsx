'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useClientServiceQuery } from '@/features/my-services/hooks';
import { formatCurrency } from '@/lib/formatters';
import {
  useAdditionalBudgetsQuery,
  useCreateAdditionalBudgetMutation,
} from '../hooks';
import { budgetFormSchema, type BudgetFormValues } from '../schemas';
import { AdditionalStatusBadge } from './additional-budgets-client-section';
import { emptyOption, OptionCard, toOptionInput } from './budget-builder';
import { BudgetLineList } from './budget-line-list';

// H-06 (`/pro/servicios/[serviceId]/adicional`): con el servicio aceptado o en curso, el
// profesional asignado manda un presupuesto adicional con el mismo esquema de ítems que las
// opciones. El precio pactado no se edita: solo suma lo que el cliente acepte.
export function ProAdditionalBudgetScreen({
  serviceId,
}: {
  serviceId: string;
}) {
  const t = useTranslations('budgets.additional');
  const {
    data: service,
    isPending,
    isError,
    refetch,
  } = useClientServiceQuery(serviceId);

  if (isPending) return <Skeleton className="h-96" />;
  if (isError || !service) {
    return (
      <EmptyState
        variant="error"
        title={t('serviceLoadError')}
        action={{ label: t('retry'), onClick: () => void refetch() }}
      />
    );
  }

  const canSend =
    service.status === 'ACCEPTED' || service.status === 'IN_PROGRESS';

  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        nativeButton={false}
        render={
          <Link href="/pro/servicios">
            <ArrowLeft />
            {t('back')}
          </Link>
        }
      />
      <p className="text-sm">
        <strong>{service.title}</strong> · {t('priceLocked')}
      </p>
      {canSend ? (
        <AdditionalForm serviceId={serviceId} />
      ) : (
        <EmptyState title={t('notAllowed')} />
      )}
      <SentBudgets serviceId={serviceId} />
    </div>
  );
}

function AdditionalForm({ serviceId }: { serviceId: string }) {
  const t = useTranslations('budgets.additional');
  const mutation = useCreateAdditionalBudgetMutation(serviceId);
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BudgetFormValues>({
    resolver: standardSchemaResolver(budgetFormSchema),
    defaultValues: { options: [emptyOption()] },
  });

  function onSubmit(values: BudgetFormValues) {
    mutation.mutate(toOptionInput(values.options[0]), {
      onSuccess: () => reset({ options: [emptyOption()] }),
    });
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-4"
      noValidate
    >
      <p className="text-muted-foreground text-sm">{t('proHint')}</p>
      <div className="max-w-2xl">
        <OptionCard
          index={0}
          control={control}
          register={register}
          errors={errors}
          canRemove={false}
          onRemove={() => undefined}
          title={t('formTitle')}
        />
      </div>
      <Button type="submit" className="w-fit" disabled={mutation.isPending}>
        {mutation.isPending ? t('sending') : t('send')}
      </Button>
    </form>
  );
}

function SentBudgets({ serviceId }: { serviceId: string }) {
  const t = useTranslations('budgets.additional');
  const { data, isPending, isError, refetch } =
    useAdditionalBudgetsQuery(serviceId);

  if (isPending) return <Skeleton className="h-32" />;
  if (isError) {
    return (
      <EmptyState
        variant="error"
        title={t('loadError')}
        action={{ label: t('retry'), onClick: () => void refetch() }}
      />
    );
  }
  return (
    <section aria-labelledby="sent-title" className="flex flex-col gap-3">
      <h2 id="sent-title" className="text-lg font-semibold">
        {t('sentTitle')}
      </h2>
      {data.length === 0 ? (
        <EmptyState title={t('noneSent')} />
      ) : (
        data.map((budget) => (
          <Card key={budget.referenceId}>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>{budget.label}</CardTitle>
                <AdditionalStatusBadge budget={budget} />
              </div>
              {budget.additionalStatus === 'ACCEPTED' && (
                <p className="font-medium">
                  {t('acceptedTotal', {
                    total: formatCurrency(budget.totalPrice),
                  })}
                </p>
              )}
            </CardHeader>
            <CardContent>
              <BudgetLineList
                lines={budget.lineItems}
                showSelection={budget.additionalStatus === 'ACCEPTED'}
              />
            </CardContent>
          </Card>
        ))
      )}
    </section>
  );
}
