'use client';

import { Check, Clock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import { formatCurrency } from '@/lib/formatters';
import type { BudgetOption } from '../api';
import { useBudgetOptionsQuery, useSelectBudgetOptionMutation } from '../hooks';
import { choicesToReferenceIds, hasChoices, initialChoices } from '../schemas';
import {
  BudgetItemSelection,
  type BudgetChoices,
} from './budget-item-selection';
import { BudgetLineList } from './budget-line-list';

interface BudgetComparatorProps {
  serviceId: string;
  requestId: string;
  // Solo se puede elegir mientras la oferta sigue pendiente (select de una oferta no PENDING -> 409).
  canSelect: boolean;
  // Con una opción ya elegida se ofrece ir al contrato (acción del padre).
  renderSelectedAction?: (option: BudgetOption) => React.ReactNode;
}

// Comparador lado a lado de las opciones de presupuesto de una oferta (W3b-2): en escritorio una
// columna por opción, en móvil se apilan. "Menor precio" se calcula acá (el backend no marca una
// opción recomendada).
export function BudgetComparator({
  serviceId,
  requestId,
  canSelect,
  renderSelectedAction,
}: BudgetComparatorProps) {
  const t = useTranslations('budgets.compare');
  const { data, isPending, isError, refetch } = useBudgetOptionsQuery(
    serviceId,
    requestId,
  );
  const selectMutation = useSelectBudgetOptionMutation(serviceId);
  const [pending, setPending] = useState<BudgetOption | null>(null);
  const [choices, setChoices] = useState<BudgetChoices>({
    optional: [],
    alternatives: {},
  });
  const pendingHasChoices = pending ? hasChoices(pending.lineItems) : false;

  function openConfirm(option: BudgetOption) {
    setChoices(initialChoices(option.lineItems));
    setPending(option);
  }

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
  if (data.length === 0) {
    return <EmptyState title={t('empty')} description={t('emptyHint')} />;
  }

  const cheapest =
    data.length > 1 ? Math.min(...data.map((o) => o.totalPrice)) : undefined;
  const selected = data.find((o) => o.isSelected);

  return (
    <div className="flex flex-col gap-4">
      <div
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        data-testid="budget-compare-grid"
      >
        {data.map((option) => {
          const isCheapest = option.totalPrice === cheapest;
          return (
            <Card
              key={option.referenceId}
              data-testid={`compare-option-${option.label}`}
              className={option.isSelected ? 'ring-primary ring-2' : undefined}
            >
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>{option.label}</CardTitle>
                  {option.isSelected && (
                    <Badge>
                      <Check />
                      {t('chosen')}
                    </Badge>
                  )}
                  {isCheapest && !option.isSelected && (
                    <Badge variant="secondary">{t('cheapest')}</Badge>
                  )}
                </div>
                {option.description && (
                  <CardDescription>{option.description}</CardDescription>
                )}
                <p
                  className="font-heading text-3xl font-semibold"
                  aria-label={t('totalAria', {
                    label: option.label,
                    total: formatCurrency(option.totalPrice),
                  })}
                >
                  {formatCurrency(option.totalPrice)}
                </p>
                {option.minTotalPrice !== option.maxTotalPrice &&
                  !option.isSelected && (
                    <p className="text-muted-foreground text-xs">
                      {t('range', {
                        min: formatCurrency(option.minTotalPrice),
                        max: formatCurrency(option.maxTotalPrice),
                      })}
                    </p>
                  )}
                {option.estimatedHours !== undefined &&
                  option.estimatedHours !== null && (
                    <p className="text-muted-foreground flex items-center gap-1 text-xs">
                      <Clock className="size-3" />
                      {t('hours', { hours: option.estimatedHours })}
                    </p>
                  )}
              </CardHeader>
              <CardContent>
                <BudgetLineList
                  lines={option.lineItems}
                  showSelection={option.isSelected}
                />
              </CardContent>
              {canSelect && !selected && (
                <CardFooter>
                  <Button
                    className="w-full"
                    variant={isCheapest ? 'default' : 'outline'}
                    disabled={selectMutation.isPending}
                    aria-label={t('chooseNamed', { label: option.label })}
                    onClick={() => openConfirm(option)}
                  >
                    {t('choose')}
                  </Button>
                </CardFooter>
              )}
            </Card>
          );
        })}
      </div>

      {selected && renderSelectedAction?.(selected)}

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('confirmTitle', { label: pending?.label ?? '' })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingHasChoices
                ? t('confirmDescriptionChoices')
                : t('confirmDescription', {
                    total: pending ? formatCurrency(pending.totalPrice) : '',
                  })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {pending && pendingHasChoices && (
            <div className="max-h-[50vh] overflow-y-auto">
              <BudgetItemSelection
                idPrefix={`select-${pending.referenceId}`}
                lines={pending.lineItems}
                value={choices}
                onChange={setChoices}
              />
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={selectMutation.isPending}
              onClick={() => {
                if (!pending) return;
                selectMutation.mutate(
                  {
                    requestId,
                    optionId: pending.referenceId,
                    selectedItemReferenceIds: pendingHasChoices
                      ? choicesToReferenceIds(choices)
                      : undefined,
                  },
                  { onSettled: () => setPending(null) },
                );
              }}
            >
              {t('confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
