'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { ServiceStatus } from '@/features/services/api';
import { formatCurrency } from '@/lib/formatters';
import type { BudgetOption } from '../api';
import {
  useAdditionalBudgetsQuery,
  useAnswerAdditionalBudgetMutation,
} from '../hooks';
import { choicesToReferenceIds, hasChoices, initialChoices } from '../schemas';
import {
  BudgetItemSelection,
  type BudgetChoices,
} from './budget-item-selection';
import { BudgetLineList } from './budget-line-list';

const VISIBLE_STATUSES: ServiceStatus[] = [
  'ACCEPTED',
  'IN_PROGRESS',
  'COMPLETED',
];

// H-06: presupuestos adicionales que manda el profesional después de aceptar (trabajo real que
// encontró). El cliente los acepta total o parcialmente, o los rechaza. El monto del servicio
// solo cambia con lo que acepta.
export function AdditionalBudgetsClientSection({
  serviceId,
  status,
}: {
  serviceId: string;
  status: ServiceStatus;
}) {
  const t = useTranslations('budgets.additional');
  const visible = VISIBLE_STATUSES.includes(status);
  const { data, isPending, isError, refetch } =
    useAdditionalBudgetsQuery(serviceId);

  if (!visible) return null;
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
  if (data.length === 0) return null;

  const canAnswer = status === 'ACCEPTED' || status === 'IN_PROGRESS';
  return (
    <section aria-labelledby="additional-title" className="flex flex-col gap-4">
      <h2 id="additional-title" className="text-lg font-semibold">
        {t('title')}
      </h2>
      <p className="text-muted-foreground text-sm">{t('clientHint')}</p>
      {data.map((budget) => (
        <AdditionalBudgetCard
          key={budget.referenceId}
          serviceId={serviceId}
          budget={budget}
          canAnswer={canAnswer}
        />
      ))}
    </section>
  );
}

export function AdditionalStatusBadge({ budget }: { budget: BudgetOption }) {
  const t = useTranslations('budgets.additional');
  const status = budget.additionalStatus ?? 'PENDING';
  return (
    <Badge
      variant={
        status === 'ACCEPTED'
          ? 'default'
          : status === 'REJECTED'
            ? 'outline'
            : 'secondary'
      }
    >
      {t(`status.${status}`)}
    </Badge>
  );
}

function AdditionalBudgetCard({
  serviceId,
  budget,
  canAnswer,
}: {
  serviceId: string;
  budget: BudgetOption;
  canAnswer: boolean;
}) {
  const t = useTranslations('budgets.additional');
  const mutation = useAnswerAdditionalBudgetMutation(serviceId);
  const [choices, setChoices] = useState<BudgetChoices>(() =>
    initialChoices(budget.lineItems),
  );
  const pending = budget.additionalStatus === 'PENDING';
  const withChoices = hasChoices(budget.lineItems);

  return (
    <Card data-testid={`additional-${budget.referenceId}`}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{budget.label}</CardTitle>
          <AdditionalStatusBadge budget={budget} />
        </div>
        {budget.description && (
          <CardDescription>{budget.description}</CardDescription>
        )}
        {!pending && budget.additionalStatus === 'ACCEPTED' && (
          <p className="font-medium">
            {t('acceptedTotal', { total: formatCurrency(budget.totalPrice) })}
          </p>
        )}
      </CardHeader>
      <CardContent>
        {pending && canAnswer && withChoices ? (
          <BudgetItemSelection
            idPrefix={`additional-${budget.referenceId}`}
            lines={budget.lineItems}
            value={choices}
            onChange={setChoices}
          />
        ) : (
          <>
            <BudgetLineList
              lines={budget.lineItems}
              showSelection={budget.additionalStatus === 'ACCEPTED'}
            />
            {pending && (
              <p className="mt-2 font-medium">
                {t('pendingTotal', {
                  total: formatCurrency(budget.totalPrice),
                })}
              </p>
            )}
          </>
        )}
      </CardContent>
      {pending && canAnswer && (
        <CardFooter className="flex flex-wrap gap-2">
          <Button
            disabled={mutation.isPending}
            onClick={() =>
              mutation.mutate({
                budgetId: budget.referenceId,
                accept: true,
                selectedItemReferenceIds: withChoices
                  ? choicesToReferenceIds(choices)
                  : undefined,
              })
            }
          >
            {withChoices ? t('acceptSelection') : t('accept')}
          </Button>
          <Button
            variant="outline"
            disabled={mutation.isPending}
            onClick={() =>
              mutation.mutate({ budgetId: budget.referenceId, accept: false })
            }
          >
            {t('reject')}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
