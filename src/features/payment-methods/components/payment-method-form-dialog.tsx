'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import type { CreatePaymentMethodDto } from '../api';
import { useCreatePaymentMethodMutation } from '../hooks';
import {
  paymentMethodFormSchema,
  type PaymentMethodFormValues,
} from '../schemas';

const TYPES = ['CREDIT_CARD', 'DEBIT_CARD', 'CASH'] as const;
const BRANDS = ['visa', 'mastercard', 'other'] as const;
type ErrorKey = 'required' | 'tooLong' | 'last4' | 'month' | 'year' | 'expired';

const defaults = (isFirst: boolean): PaymentMethodFormValues => ({
  name: '',
  type: 'CREDIT_CARD',
  cardBrand: undefined,
  cardLast4: '',
  cardExpMonth: undefined,
  cardExpYear: undefined,
  isDefault: isFirst,
});

// Alta de un método de pago (W3b-5). Solo marca, últimos 4 y vencimiento: el número completo y el
// CVV los captura la pasarela en el checkout, nunca esta pantalla.
export function PaymentMethodFormDialog({ isFirst }: { isFirst: boolean }) {
  const t = useTranslations('paymentMethods');
  const tCommon = useTranslations('common');
  const [open, setOpen] = useState(false);
  const mutation = useCreatePaymentMethodMutation();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentMethodFormValues>({
    resolver: standardSchemaResolver(paymentMethodFormSchema),
    defaultValues: defaults(isFirst),
  });
  const type = useWatch({ control, name: 'type' });
  const err = (message?: string) =>
    message ? (
      <p className="text-destructive-text text-xs" role="alert">
        {t(`form.errors.${message as ErrorKey}`)}
      </p>
    ) : null;

  function onSubmit(values: PaymentMethodFormValues) {
    const isCard = values.type !== 'CASH';
    mutation.mutate(
      {
        name: values.name,
        type: values.type,
        provider: isCard ? 'DINELCO' : 'CASH',
        isDefault: values.isDefault,
        // El Swagger declara `details` como Record<string, never> (inexacto): se castea a ese tipo.
        details: isCard
          ? ({
              cardLast4: values.cardLast4,
              cardBrand: values.cardBrand,
              cardExpMonth: values.cardExpMonth,
              cardExpYear: values.cardExpYear,
            } as unknown as CreatePaymentMethodDto['details'])
          : undefined,
      },
      {
        onSuccess: () => {
          setOpen(false);
          reset(defaults(false));
        },
      },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next: boolean) => {
        setOpen(next);
        if (!next) reset(defaults(isFirst));
      }}
    >
      <DialogTrigger
        render={
          <Button>
            <Plus />
            {t('add')}
          </Button>
        }
      />
      <DialogContent>
        <form
          onSubmit={(event) => void handleSubmit(onSubmit)(event)}
          className="flex flex-col gap-4"
          noValidate
        >
          <DialogHeader>
            <DialogTitle>{t('form.title')}</DialogTitle>
            <DialogDescription>{t('form.description')}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pm-name">{t('form.name')}</Label>
            <Input
              id="pm-name"
              aria-invalid={!!errors.name}
              {...register('name')}
            />
            {err(errors.name?.message)}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pm-type">{t('form.type')}</Label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) =>
                    field.onChange(value as PaymentMethodFormValues['type'])
                  }
                >
                  <SelectTrigger id="pm-type" className="w-full">
                    <SelectValue>
                      {(value: PaymentMethodFormValues['type']) =>
                        t(`type.${value}`)
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {TYPES.map((option) => (
                      <SelectItem key={option} value={option}>
                        {t(`type.${option}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {type !== 'CASH' && (
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pm-brand">{t('form.brand')}</Label>
                <Controller
                  control={control}
                  name="cardBrand"
                  render={({ field }) => (
                    <Select
                      value={field.value ?? null}
                      onValueChange={(value) =>
                        field.onChange(value ?? undefined)
                      }
                    >
                      <SelectTrigger
                        id="pm-brand"
                        className="w-full"
                        aria-invalid={!!errors.cardBrand}
                      >
                        <SelectValue placeholder={t('form.brandPlaceholder')}>
                          {(value: string | null) =>
                            value
                              ? t(`brand.${value as (typeof BRANDS)[number]}`)
                              : t('form.brandPlaceholder')
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {BRANDS.map((brand) => (
                          <SelectItem key={brand} value={brand}>
                            {t(`brand.${brand}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {err(errors.cardBrand?.message)}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pm-last4">{t('form.last4')}</Label>
                <Input
                  id="pm-last4"
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="off"
                  aria-invalid={!!errors.cardLast4}
                  {...register('cardLast4')}
                />
                {err(errors.cardLast4?.message)}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pm-month">{t('form.expMonth')}</Label>
                <Input
                  id="pm-month"
                  type="number"
                  min={1}
                  max={12}
                  aria-invalid={!!errors.cardExpMonth}
                  {...register('cardExpMonth', {
                    setValueAs: (value: string) =>
                      value === '' || value == null ? undefined : Number(value),
                  })}
                />
                {err(errors.cardExpMonth?.message)}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pm-year">{t('form.expYear')}</Label>
                <Input
                  id="pm-year"
                  type="number"
                  aria-invalid={!!errors.cardExpYear}
                  {...register('cardExpYear', {
                    setValueAs: (value: string) =>
                      value === '' || value == null ? undefined : Number(value),
                  })}
                />
                {err(errors.cardExpYear?.message)}
              </div>
            </div>
          )}

          <Controller
            control={control}
            name="isDefault"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Switch
                  id="pm-default"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <Label htmlFor="pm-default" className="font-normal">
                  {t('form.isDefault')}
                </Label>
              </div>
            )}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              {tCommon('actions.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? t('form.saving') : t('form.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
