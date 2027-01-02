'use client';

import { useTranslations } from 'next-intl';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { BudgetLineItem } from '../api';

interface BudgetLineListProps {
  lines: BudgetLineItem[];
  /** Con el presupuesto ya aceptado se marca, con texto, qué quedó afuera. */
  showSelection: boolean;
}

// Lista de renglones con su tipo (obligatorio / opcional / alternativa de un grupo). El estado
// "no incluido" se comunica con texto, no solo con el tachado.
export function BudgetLineList({ lines, showSelection }: BudgetLineListProps) {
  const t = useTranslations('budgets.compare');
  const ts = useTranslations('budgets.selection');
  return (
    <ul className="flex flex-col divide-y text-sm">
      {lines.map((line) => {
        const excluded = showSelection && !line.isSelected;
        const kind =
          line.selectionType === 'OPTIONAL'
            ? ts('badgeOptional')
            : line.selectionType === 'ALTERNATIVE'
              ? ts('badgeAlternative', { group: line.alternativeGroup ?? '' })
              : null;
        return (
          <li
            key={line.referenceId}
            className="flex items-start justify-between gap-3 py-1.5"
          >
            <span className={cn('min-w-0', excluded && 'line-through')}>
              {line.description}
              <span className="text-muted-foreground block text-xs no-underline">
                {t(`type.${line.itemType}`)} · {line.quantity} ×{' '}
                {formatCurrency(line.unitPrice)}
                {kind ? ` · ${kind}` : ''}
                {excluded ? ` · ${ts('notIncluded')}` : ''}
              </span>
            </span>
            <span
              className={cn('shrink-0 font-medium', excluded && 'line-through')}
            >
              {formatCurrency(line.subtotal)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
