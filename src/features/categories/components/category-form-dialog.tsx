'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ColorPicker } from '@/components/ui/color-picker';
import { IconPicker } from '@/components/ui/icon-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/core/api-client/errors';
import { applyApiFieldErrors } from '@/core/api-client/form-errors';
import type { Category, CreateCategoryDto } from '../api';
import {
  useCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from '../hooks';
import { categoryFormSchema, type CategoryFormValues } from '../schemas';

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category;
}

function buildDefaultValues(category?: Category): CategoryFormValues {
  return {
    name: category?.name ?? '',
    slug: category?.slug ?? '',
    description: category?.description ?? '',
    icon: category?.icon ?? '',
    color: category?.color ?? '',
    isVisible: category?.isVisible ?? true,
    parentCategoryReferenceId: category?.parentCategoryReferenceId ?? '',
    maxBudgetOptionsPerRequest: category?.maxBudgetOptionsPerRequest ?? 3,
  };
}

// El payload de creación y edición comparte forma (CreateCategoryDto/UpdateCategoryDto tienen los
// mismos campos en la práctica) — se arma una sola vez y se reusa para ambas mutations.
// `sortOrder`/`status`/`requiresVerification` no se exponen como input en el diálogo (ver
// schemas.ts): al editar viajan sin cambios desde la categoría original, al crear usan los
// mismos defaults que documenta CreateCategoryDto en el Swagger (0 / ACTIVE / false).
function buildPayload(
  values: CategoryFormValues,
  category?: Category,
): CreateCategoryDto {
  return {
    name: values.name,
    slug: values.slug || undefined,
    description: values.description || undefined,
    icon: values.icon || undefined,
    color: values.color || undefined,
    sortOrder: category?.sortOrder ?? 0,
    status: category?.status ?? 'ACTIVE',
    isVisible: values.isVisible,
    requiresVerification: category?.requiresVerification ?? false,
    parentCategoryReferenceId: values.parentCategoryReferenceId || undefined,
    maxBudgetOptionsPerRequest: values.maxBudgetOptionsPerRequest,
  };
}

// Valor centinela del selector para "sin categoría padre" (Base UI no admite `''` como ítem).
const NO_PARENT = '__none__';

const CATEGORY_FIELDS = [
  'name',
  'slug',
  'color',
  'parentCategoryReferenceId',
  'maxBudgetOptionsPerRequest',
] as const;

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
}: CategoryFormDialogProps) {
  const t = useTranslations('categories.form');
  const tCommon = useTranslations('common');
  const isEditing = !!category;
  const createMutation = useCreateCategoryMutation();
  const updateMutation = useUpdateCategoryMutation();
  const mutation = isEditing ? updateMutation : createMutation;
  const { data: categories } = useCategoriesQuery({ enabled: open });
  // Una categoría no puede ser su propia padre: se la saca de las opciones al editar.
  const parentOptions = (categories ?? []).filter(
    (option) => option.referenceId !== category?.referenceId,
  );

  // Sin generic explícito en useForm: se deja que el tipo de los campos se infiera del propio
  // resolver (un generic explícito choca con la forma de `Resolver<T>` de @hookform/resolvers).
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: standardSchemaResolver(categoryFormSchema),
    defaultValues: buildDefaultValues(category),
  });

  useEffect(() => {
    if (open) {
      reset(buildDefaultValues(category));
    }
  }, [open, category, reset]);

  function onSubmit(values: CategoryFormValues) {
    const payload = buildPayload(values, category);
    if (category) {
      updateMutation.mutate(
        { referenceId: category.referenceId, dto: payload },
        {
          onSuccess: () => onOpenChange(false),
          onError: (error) =>
            applyApiFieldErrors(error, setError, CATEGORY_FIELDS),
        },
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => onOpenChange(false),
        onError: (error) =>
          applyApiFieldErrors(error, setError, CATEGORY_FIELDS),
      });
    }
  }

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? 'Ocurrió un error inesperado. Intentá de nuevo.'
        : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          onSubmit={(event) => void handleSubmit(onSubmit)(event)}
          className="flex flex-col gap-4"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>
              {isEditing ? t('editTitle') : t('createTitle')}
            </DialogTitle>
            <DialogDescription>
              {isEditing ? t('editDescription') : t('createDescription')}
            </DialogDescription>
          </DialogHeader>

          {errorMessage && (
            <p className="text-destructive text-sm">{errorMessage}</p>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="name">{t('name')}</Label>
            <Input
              id="name"
              aria-invalid={!!errors.name}
              {...register('name')}
            />
            {errors.name && (
              <p className="text-destructive text-sm">{errors.name.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="slug">{t('slug')}</Label>
            <Input
              id="slug"
              placeholder={t('slugPlaceholder')}
              aria-invalid={!!errors.slug}
              {...register('slug')}
            />
            {errors.slug && (
              <p className="text-destructive text-sm">{errors.slug.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">{t('description')}</Label>
            <Textarea id="description" {...register('description')} />
          </div>

          <div className="flex gap-4">
            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="icon">{t('icon')}</Label>
              <Controller
                control={control}
                name="icon"
                render={({ field }) => (
                  <IconPicker
                    id="icon"
                    value={field.value || undefined}
                    onChange={(value) => field.onChange(value ?? '')}
                  />
                )}
              />
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="color">{t('color')}</Label>
              <Controller
                control={control}
                name="color"
                render={({ field }) => (
                  <ColorPicker
                    id="color"
                    value={field.value || undefined}
                    onChange={(value) => field.onChange(value ?? '')}
                    aria-invalid={!!errors.color}
                  />
                )}
              />
              {errors.color && (
                <p className="text-destructive text-sm">
                  {errors.color.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="parentCategoryReferenceId">{t('parentId')}</Label>
            <Controller
              control={control}
              name="parentCategoryReferenceId"
              render={({ field }) => (
                <Select
                  value={field.value || NO_PARENT}
                  onValueChange={(value) =>
                    field.onChange(value === NO_PARENT ? '' : (value ?? ''))
                  }
                >
                  <SelectTrigger
                    id="parentCategoryReferenceId"
                    aria-invalid={!!errors.parentCategoryReferenceId}
                  >
                    <SelectValue>
                      {(value: string | null) =>
                        value === NO_PARENT
                          ? t('parentNone')
                          : // Mientras cargan las opciones no se conoce el nombre del padre.
                            (parentOptions.find(
                              (option) => option.referenceId === value,
                            )?.name ?? '')
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_PARENT}>{t('parentNone')}</SelectItem>
                    {parentOptions.map((option) => (
                      <SelectItem
                        key={option.referenceId}
                        value={option.referenceId}
                      >
                        {option.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.parentCategoryReferenceId && (
              <p className="text-destructive text-sm">
                {errors.parentCategoryReferenceId.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="maxBudgetOptionsPerRequest">
              {t('maxBudgetOptionsPerRequest')}
            </Label>
            <Input
              id="maxBudgetOptionsPerRequest"
              type="number"
              min={1}
              aria-invalid={!!errors.maxBudgetOptionsPerRequest}
              {...register('maxBudgetOptionsPerRequest', {
                valueAsNumber: true,
              })}
            />
            {errors.maxBudgetOptionsPerRequest && (
              <p className="text-destructive text-sm">
                {errors.maxBudgetOptionsPerRequest.message}
              </p>
            )}
          </div>

          <Controller
            control={control}
            name="isVisible"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Switch
                  id="isVisible"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked)}
                />
                <Label htmlFor="isVisible" className="font-normal">
                  {t('visibleLabel')}
                </Label>
              </div>
            )}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {tCommon('actions.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending
                ? tCommon('states.saving')
                : isEditing
                  ? tCommon('actions.saveChanges')
                  : t('submitCreate')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
