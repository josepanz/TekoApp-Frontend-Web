'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import type { MaterialCatalogItem } from '@/features/material-catalog/api';
import { formatCurrency } from '@/lib/formatters';
import type { BudgetOption } from '../api';
import { useBudgetOptionsQuery, useReplaceBudgetMutation } from '../hooks';
import {
  budgetFormSchema,
  lineSubtotal,
  optionRange,
  SELECTION_TYPES,
  type BudgetFormValues,
  type LineItemFormValues,
} from '../schemas';
import { CatalogPickerDialog } from './catalog-picker-dialog';

type ErrorKey =
  | 'required'
  | 'positive'
  | 'lineItems'
  | 'options'
  | 'groupRequired'
  | 'groupTooSmall'
  | 'onlyOptional';
const errorKey = (message: string) => `errors.${message as ErrorKey}` as const;

const ITEM_TYPES = ['MATERIAL', 'LABOR', 'OTHER'] as const;
// Default de `Category.maxBudgetOptionsPerRequest` del backend; si el profesional pasa el tope
// real, el PUT responde 400 con el mensaje y se muestra tal cual.
const DEFAULT_MAX_OPTIONS = 3;

const emptyLine = (
  itemType: LineItemFormValues['itemType'] = 'MATERIAL',
): LineItemFormValues => ({
  itemType,
  description: '',
  quantity: 1,
  unitPrice: 0,
  selectionType: 'REQUIRED',
  alternativeGroup: '',
});

export const emptyOption = () => ({
  label: '',
  description: '',
  estimatedHours: undefined,
  lineItems: [emptyLine()],
});

function toFormValues(options: BudgetOption[]): BudgetFormValues {
  if (options.length === 0) {
    return { options: [emptyOption()] };
  }
  return {
    options: options.map((option) => ({
      label: option.label,
      description: option.description ?? '',
      estimatedHours: option.estimatedHours ?? undefined,
      lineItems: option.lineItems.map((item) => ({
        itemType: item.itemType,
        catalogItemReferenceId: item.catalogItemReferenceId ?? undefined,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        // Opciones guardadas antes de H-06 no traen tipo: son obligatorias.
        selectionType: item.selectionType ?? 'REQUIRED',
        alternativeGroup: item.alternativeGroup ?? '',
      })),
    })),
  };
}

/** Cuerpo del PUT/POST: el grupo solo viaja en las alternativas. */
export function toOptionInput(option: BudgetFormValues['options'][number]) {
  return {
    label: option.label,
    description: option.description || undefined,
    estimatedHours: option.estimatedHours,
    lineItems: option.lineItems.map((item) => ({
      itemType: item.itemType,
      catalogItemReferenceId: item.catalogItemReferenceId,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      selectionType: item.selectionType,
      alternativeGroup:
        item.selectionType === 'ALTERNATIVE'
          ? item.alternativeGroup?.trim()
          : undefined,
    })),
  };
}

interface BudgetBuilderProps {
  serviceId: string;
  requestId: string;
  categoryReferenceId?: string;
  maxOptions?: number;
}

// Builder de presupuesto multi-opción del profesional (W3b-1). Reemplaza el set completo de
// opciones de la oferta (PUT) — mismo contrato que Mobile. El total de cada opción se calcula acá
// solo como vista previa: el backend recalcula `subtotal`/`totalPrice` server-side.
export function BudgetBuilder({
  serviceId,
  requestId,
  categoryReferenceId,
  maxOptions = DEFAULT_MAX_OPTIONS,
}: BudgetBuilderProps) {
  const t = useTranslations('budgets.builder');
  const { data, isPending, isError, refetch } = useBudgetOptionsQuery(
    serviceId,
    requestId,
  );

  if (isPending) {
    return <Skeleton className="h-96" />;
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

  return (
    <BudgetForm
      // La key fuerza a re-inicializar el formulario si el set guardado cambia desde afuera.
      key={data.map((o) => o.referenceId).join('|')}
      serviceId={serviceId}
      requestId={requestId}
      initial={toFormValues(data)}
      hasSaved={data.length > 0}
      categoryReferenceId={categoryReferenceId}
      maxOptions={maxOptions}
    />
  );
}

function BudgetForm({
  serviceId,
  requestId,
  initial,
  hasSaved,
  categoryReferenceId,
  maxOptions,
}: {
  serviceId: string;
  requestId: string;
  initial: BudgetFormValues;
  hasSaved: boolean;
  categoryReferenceId?: string;
  maxOptions: number;
}) {
  const t = useTranslations('budgets.builder');
  const mutation = useReplaceBudgetMutation(serviceId, requestId);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BudgetFormValues>({
    resolver: standardSchemaResolver(budgetFormSchema),
    defaultValues: initial,
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'options',
  });

  function onSubmit(values: BudgetFormValues) {
    mutation.mutate({ options: values.options.map(toOptionInput) });
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-6"
      noValidate
    >
      <p className="text-muted-foreground text-sm">
        {hasSaved ? t('savedHint') : t('newHint', { max: maxOptions })}
      </p>

      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {fields.map((field, index) => (
          <OptionCard
            key={field.id}
            index={index}
            control={control}
            register={register}
            errors={errors}
            categoryReferenceId={categoryReferenceId}
            canRemove={fields.length > 1}
            onRemove={() => remove(index)}
          />
        ))}
      </div>
      {errors.options?.message && (
        <p className="text-destructive-text text-sm" role="alert">
          {t(errorKey(errors.options.message))}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={fields.length >= maxOptions}
          onClick={() => append(emptyOption())}
        >
          <Plus />
          {t('addOption')}
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? t('saving') : t('save')}
        </Button>
        {fields.length >= maxOptions && (
          <span className="text-muted-foreground text-xs">
            {t('maxReached', { max: maxOptions })}
          </span>
        )}
      </div>
    </form>
  );
}

export function OptionCard({
  index,
  control,
  register,
  errors,
  categoryReferenceId,
  canRemove,
  onRemove,
  title,
}: {
  index: number;
  control: Control<BudgetFormValues>;
  register: UseFormRegister<BudgetFormValues>;
  errors: FieldErrors<BudgetFormValues>;
  categoryReferenceId?: string;
  canRemove: boolean;
  onRemove: () => void;
  title?: string;
}) {
  const t = useTranslations('budgets.builder');
  const { fields, append, remove } = useFieldArray({
    control,
    name: `options.${index}.lineItems`,
  });
  const lines = useWatch({ control, name: `options.${index}.lineItems` });
  const range = optionRange({ lineItems: lines });
  const optionErrors = errors.options?.[index];
  const fieldError = (message?: string) =>
    message ? (
      <p className="text-destructive-text text-xs" role="alert">
        {t(errorKey(message))}
      </p>
    ) : null;

  function addFromCatalog(item: MaterialCatalogItem) {
    append({
      itemType: 'MATERIAL',
      catalogItemReferenceId: item.referenceId,
      description: item.name,
      quantity: 1,
      unitPrice: item.defaultPrice,
      selectionType: 'REQUIRED',
      alternativeGroup: '',
    });
  }

  return (
    <Card data-testid={`budget-option-${index}`}>
      <CardHeader>
        <CardTitle>{title ?? t('optionTitle', { n: index + 1 })}</CardTitle>
        <CardDescription>
          <span className="text-foreground font-heading text-2xl font-semibold">
            {range.min === range.max
              ? formatCurrency(range.min)
              : t('rangePreview', {
                  min: formatCurrency(range.min),
                  max: formatCurrency(range.max),
                })}
          </span>{' '}
          <span className="text-muted-foreground text-xs">
            {t('totalPreview')}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`label-${index}`}>{t('label')}</Label>
          <Input
            id={`label-${index}`}
            aria-invalid={!!optionErrors?.label}
            {...register(`options.${index}.label`)}
          />
          {fieldError(optionErrors?.label?.message)}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`description-${index}`}>{t('description')}</Label>
          <Textarea
            id={`description-${index}`}
            {...register(`options.${index}.description`)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`hours-${index}`}>{t('estimatedHours')}</Label>
          <Input
            id={`hours-${index}`}
            type="number"
            min={0}
            step="0.5"
            aria-invalid={!!optionErrors?.estimatedHours}
            {...register(`options.${index}.estimatedHours`, {
              setValueAs: (value: string) =>
                value === '' || value === undefined || value === null
                  ? undefined
                  : Number(value),
            })}
          />
          {fieldError(optionErrors?.estimatedHours?.message)}
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">{t('lineItems')}</p>
          {fields.map((field, lineIndex) => (
            <div
              key={field.id}
              data-testid={`line-${index}-${lineIndex}`}
              className="bg-muted/40 flex flex-col gap-2 rounded-lg border p-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`type-${index}-${lineIndex}`}>
                    {t('itemType')}
                  </Label>
                  <Controller
                    control={control}
                    name={`options.${index}.lineItems.${lineIndex}.itemType`}
                    render={({ field: typeField }) => (
                      <Select
                        value={typeField.value}
                        onValueChange={(value) =>
                          typeField.onChange(
                            value as LineItemFormValues['itemType'],
                          )
                        }
                      >
                        <SelectTrigger
                          id={`type-${index}-${lineIndex}`}
                          className="w-full"
                        >
                          <SelectValue>
                            {(value: LineItemFormValues['itemType']) =>
                              t(`type.${value}`)
                            }
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {ITEM_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {t(`type.${type}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`desc-${index}-${lineIndex}`}>
                    {t('lineDescription')}
                  </Label>
                  <Input
                    id={`desc-${index}-${lineIndex}`}
                    aria-invalid={
                      !!optionErrors?.lineItems?.[lineIndex]?.description
                    }
                    {...register(
                      `options.${index}.lineItems.${lineIndex}.description`,
                    )}
                  />
                  {fieldError(
                    optionErrors?.lineItems?.[lineIndex]?.description?.message,
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`qty-${index}-${lineIndex}`}>
                    {t('quantity')}
                  </Label>
                  <Input
                    id={`qty-${index}-${lineIndex}`}
                    type="number"
                    min={0}
                    step="any"
                    aria-invalid={
                      !!optionErrors?.lineItems?.[lineIndex]?.quantity
                    }
                    {...register(
                      `options.${index}.lineItems.${lineIndex}.quantity`,
                      { valueAsNumber: true },
                    )}
                  />
                  {fieldError(
                    optionErrors?.lineItems?.[lineIndex]?.quantity?.message,
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`price-${index}-${lineIndex}`}>
                    {t('unitPrice')}
                  </Label>
                  <Input
                    id={`price-${index}-${lineIndex}`}
                    type="number"
                    min={0}
                    step="any"
                    aria-invalid={
                      !!optionErrors?.lineItems?.[lineIndex]?.unitPrice
                    }
                    {...register(
                      `options.${index}.lineItems.${lineIndex}.unitPrice`,
                      { valueAsNumber: true },
                    )}
                  />
                  {fieldError(
                    optionErrors?.lineItems?.[lineIndex]?.unitPrice?.message,
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`selection-${index}-${lineIndex}`}>
                    {t('selectionType')}
                  </Label>
                  <Controller
                    control={control}
                    name={`options.${index}.lineItems.${lineIndex}.selectionType`}
                    render={({ field: selectionField }) => (
                      <Select
                        value={selectionField.value}
                        onValueChange={(value) =>
                          selectionField.onChange(
                            value as LineItemFormValues['selectionType'],
                          )
                        }
                      >
                        <SelectTrigger
                          id={`selection-${index}-${lineIndex}`}
                          className="w-full"
                        >
                          <SelectValue>
                            {(value: LineItemFormValues['selectionType']) =>
                              t(`selection.${value}`)
                            }
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {SELECTION_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {t(`selection.${type}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                {lines?.[lineIndex]?.selectionType === 'ALTERNATIVE' && (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`group-${index}-${lineIndex}`}>
                      {t('alternativeGroup')}
                    </Label>
                    <Input
                      id={`group-${index}-${lineIndex}`}
                      placeholder={t('alternativeGroupPlaceholder')}
                      aria-describedby={`group-hint-${index}-${lineIndex}`}
                      aria-invalid={
                        !!optionErrors?.lineItems?.[lineIndex]?.alternativeGroup
                      }
                      {...register(
                        `options.${index}.lineItems.${lineIndex}.alternativeGroup`,
                      )}
                    />
                    <p
                      id={`group-hint-${index}-${lineIndex}`}
                      className="text-muted-foreground text-xs"
                    >
                      {t('alternativeGroupHint')}
                    </p>
                    {fieldError(
                      optionErrors?.lineItems?.[lineIndex]?.alternativeGroup
                        ?.message,
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  {t('subtotal')}:{' '}
                  <strong>
                    {formatCurrency(lineSubtotal(lines?.[lineIndex] ?? {}))}
                  </strong>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={t('removeLine', { n: lineIndex + 1 })}
                  disabled={fields.length <= 1}
                  onClick={() => remove(lineIndex)}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          ))}
          {fieldError(
            (optionErrors?.lineItems as { message?: string } | undefined)
              ?.message,
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append(emptyLine())}
            >
              <Plus />
              {t('addLine')}
            </Button>
            <CatalogPickerDialog
              categoryReferenceId={categoryReferenceId}
              onPick={addFromCatalog}
            />
          </div>
        </div>

        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive-text w-fit"
            onClick={onRemove}
          >
            <Trash2 />
            {t('removeOption')}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
