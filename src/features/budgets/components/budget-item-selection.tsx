'use client';

import { useTranslations } from 'next-intl';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { formatCurrency } from '@/lib/formatters';
import type { BudgetLineItem } from '../api';
import {
  choicesToReferenceIds,
  estimateSelectionTotal,
  groupLines,
} from '../schemas';

export interface BudgetChoices {
  optional: string[];
  alternatives: Record<string, string>;
}

interface BudgetItemSelectionProps {
  lines: BudgetLineItem[];
  value: BudgetChoices;
  onChange: (value: BudgetChoices) => void;
  /** Prefijo para ids únicos cuando hay varias selecciones en pantalla. */
  idPrefix: string;
}

function lineLabel(line: BudgetLineItem): string {
  return `${line.description} — ${formatCurrency(line.subtotal)}`;
}

// H-06: el cliente elige qué se hace. Los obligatorios se muestran incluidos; cada grupo de
// alternativas es un radio (una sola) y los opcionales son checkboxes. El total es un estimado
// local: el definitivo lo devuelve el backend al aceptar.
export function BudgetItemSelection({
  lines,
  value,
  onChange,
  idPrefix,
}: BudgetItemSelectionProps) {
  const t = useTranslations('budgets.selection');
  const { required, optional, alternatives } = groupLines(lines);
  const estimate = estimateSelectionTotal(lines, choicesToReferenceIds(value));

  return (
    <div className="flex flex-col gap-4 text-sm">
      {required.length > 0 && (
        <section aria-labelledby={`${idPrefix}-required`}>
          <h3 id={`${idPrefix}-required`} className="mb-1 font-medium">
            {t('required')}
          </h3>
          <ul className="flex flex-col gap-1">
            {required.map((line) => (
              <li key={line.referenceId} className="flex justify-between gap-3">
                <span>{line.description}</span>
                <span className="shrink-0">
                  {formatCurrency(line.subtotal)}{' '}
                  <span className="text-muted-foreground text-xs">
                    ({t('included')})
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {alternatives.map(({ group, items }) => (
        <fieldset
          key={group}
          className="flex flex-col gap-2 rounded-lg border p-3"
        >
          <legend className="px-1 font-medium">
            {t('chooseOne', { group })}
          </legend>
          <RadioGroup
            value={value.alternatives[group] ?? null}
            onValueChange={(selected) =>
              onChange({
                ...value,
                alternatives: {
                  ...value.alternatives,
                  [group]: String(selected),
                },
              })
            }
          >
            {items.map((line) => (
              <Label
                key={line.referenceId}
                className="flex items-center gap-2 font-normal"
              >
                <RadioGroupItem value={line.referenceId} />
                {lineLabel(line)}
              </Label>
            ))}
          </RadioGroup>
        </fieldset>
      ))}

      {optional.length > 0 && (
        <fieldset className="flex flex-col gap-2 rounded-lg border p-3">
          <legend className="px-1 font-medium">{t('optional')}</legend>
          {optional.map((line) => {
            const checked = value.optional.includes(line.referenceId);
            return (
              <Label
                key={line.referenceId}
                className="flex items-center gap-2 font-normal"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={(next) =>
                    onChange({
                      ...value,
                      optional: next
                        ? [...value.optional, line.referenceId]
                        : value.optional.filter(
                            (id) => id !== line.referenceId,
                          ),
                    })
                  }
                />
                {lineLabel(line)}
              </Label>
            );
          })}
        </fieldset>
      )}

      <p aria-live="polite" className="font-medium">
        {t('estimate', { total: formatCurrency(estimate) })}
      </p>
      <p className="text-muted-foreground text-xs">{t('estimateHint')}</p>
    </div>
  );
}
