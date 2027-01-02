'use client';

import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { LocateFixed } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { CaptchaField } from '@/features/auth/captcha/captcha-field';
import { captchaErrorKey } from '@/features/auth/captcha/errors';
import { useCaptcha } from '@/features/auth/captcha/use-captcha';
import { CategoryLabel } from '@/features/categories/components/category-label';
import { useContentLiabilityGate } from '@/features/legal-consents/use-content-liability-gate';
import {
  useActiveCategoriesQuery,
  useCreateServiceRequestMutation,
  useServiceTypesQuery,
} from '../hooks';
import {
  requestServiceSchema,
  type RequestServiceFormValues,
} from '../schemas';

// Leaflet toca `window` al importarse — carga solo en el cliente (nunca en el paso de SSR).
const LocationPickerMap = dynamic(
  () => import('./location-picker-map').then((m) => m.LocationPickerMap),
  { ssr: false, loading: () => <Skeleton className="h-64 w-full" /> },
);

// Centro de Asunción por defecto — igual criterio que features/locations (mismo mercado inicial).
const DEFAULT_LOCATION = { latitude: -25.2637, longitude: -57.5759 };

export function RequestServiceForm() {
  const t = useTranslations('requestService');
  const tCaptcha = useTranslations('auth.captcha');
  const captcha = useCaptcha('service_create');
  const router = useRouter();
  const { data: categories, isPending: categoriesPending } =
    useActiveCategoriesQuery();
  const { data: serviceTypes, isPending: serviceTypesPending } =
    useServiceTypesQuery();
  const createMutation = useCreateServiceRequestMutation();
  const gate = useContentLiabilityGate();
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestServiceFormValues>({
    resolver: standardSchemaResolver(requestServiceSchema),
    defaultValues: { ...DEFAULT_LOCATION, isUrgent: false },
  });

  // Geolocalización del navegador: no usa ningún servicio pago ni geocoding externo.
  function locateMe(apply: (latitude: number, longitude: number) => void) {
    if (!navigator.geolocation) {
      setLocationError(t('form.locationUnsupported'));
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        apply(position.coords.latitude, position.coords.longitude);
      },
      () => {
        setLocating(false);
        setLocationError(t('form.locationDenied'));
      },
      { timeout: 10_000 },
    );
  }

  if (categoriesPending || serviceTypesPending) {
    return <Skeleton className="h-96 max-w-xl" />;
  }

  function onSubmit(values: RequestServiceFormValues) {
    const submit = () =>
      createMutation.mutate(
        { dto: { ...values }, captchaToken: captcha.takeToken() },
        {
          // El token es de un solo uso: cada intento necesita otro.
          onSettled: captcha.reset,
          onSuccess: () => router.push('/mis-servicios'),
          onError: (error) => {
            const captchaKey = captchaErrorKey(error);
            if (captchaKey) {
              toast.error(tCaptcha(captchaKey));
              return;
            }
            void gate.handleError(
              error,
              'No se pudo enviar la solicitud. Intentá de nuevo.',
            );
          },
        },
      );
    void gate.guard(submit);
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex max-w-xl flex-col gap-4"
      noValidate
    >
      <Card>
        <CardHeader>
          <CardTitle>{t('form.sections.whatTitle')}</CardTitle>
          <CardDescription>
            {t('form.sections.whatDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">{t('form.title')}</Label>
            <Input
              id="title"
              aria-invalid={!!errors.title}
              {...register('title')}
            />
            {errors.title && (
              <p className="text-destructive text-sm">{errors.title.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">{t('form.description')}</Label>
            <Textarea
              id="description"
              aria-invalid={!!errors.description}
              {...register('description')}
            />
            {errors.description && (
              <p className="text-destructive text-sm">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="flex gap-4">
            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="categoryReferenceId">{t('form.category')}</Label>
              <Controller
                control={control}
                name="categoryReferenceId"
                render={({ field }) => (
                  <Select
                    value={field.value || undefined}
                    onValueChange={(value) => field.onChange(value ?? '')}
                  >
                    <SelectTrigger
                      id="categoryReferenceId"
                      aria-label={t('form.category')}
                    >
                      <SelectValue placeholder={t('form.categoryPlaceholder')}>
                        {(value: string | null) => {
                          const selected = categories?.find(
                            (category) => category.referenceId === value,
                          );
                          return selected ? (
                            <CategoryLabel
                              name={selected.name}
                              icon={selected.icon}
                              color={selected.color}
                            />
                          ) : (
                            t('form.categoryPlaceholder')
                          );
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((category) => (
                        <SelectItem
                          key={category.referenceId}
                          value={category.referenceId}
                        >
                          <CategoryLabel
                            name={category.name}
                            icon={category.icon}
                            color={category.color}
                          />
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.categoryReferenceId && (
                <p className="text-destructive text-sm">
                  {errors.categoryReferenceId.message}
                </p>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <Label htmlFor="serviceTypeId">{t('form.serviceType')}</Label>
              <Controller
                control={control}
                name="serviceTypeId"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : undefined}
                    onValueChange={(value) => field.onChange(Number(value))}
                  >
                    <SelectTrigger
                      id="serviceTypeId"
                      aria-label={t('form.serviceType')}
                    >
                      <SelectValue
                        placeholder={t('form.serviceTypePlaceholder')}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceTypes?.map((type) => (
                        <SelectItem key={type.id} value={String(type.id)}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.serviceTypeId && (
                <p className="text-destructive text-sm">
                  {errors.serviceTypeId.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('form.sections.whereTitle')}</CardTitle>
          <CardDescription>{t('form.locationHint')}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="address">{t('form.address')}</Label>
            <Input
              id="address"
              aria-invalid={!!errors.address}
              {...register('address')}
            />
            {errors.address && (
              <p className="text-destructive text-sm">
                {errors.address.message}
              </p>
            )}
          </div>

          <Controller
            control={control}
            name="latitude"
            render={({ field: latField }) => (
              <Controller
                control={control}
                name="longitude"
                render={({ field: lngField }) => (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={locating}
                        onClick={() =>
                          locateMe((lat, lng) => {
                            latField.onChange(lat);
                            lngField.onChange(lng);
                          })
                        }
                      >
                        <LocateFixed aria-hidden />
                        {locating
                          ? t('form.locating')
                          : t('form.useMyLocation')}
                      </Button>
                      {locationError && (
                        <p role="alert" className="text-destructive text-sm">
                          {locationError}
                        </p>
                      )}
                    </div>
                    <LocationPickerMap
                      latitude={latField.value}
                      longitude={lngField.value}
                      onChange={(lat, lng) => {
                        latField.onChange(lat);
                        lngField.onChange(lng);
                      }}
                    />
                    {(errors.latitude || errors.longitude) && (
                      <p className="text-destructive text-sm">
                        {t('form.locationInvalid')}
                      </p>
                    )}
                  </div>
                )}
              />
            )}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('form.sections.whenTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Controller
            control={control}
            name="isUrgent"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="isUrgent"
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                />
                <Label htmlFor="isUrgent" className="font-normal">
                  {t('form.urgent')}
                </Label>
              </div>
            )}
          />
        </CardContent>
      </Card>

      <CaptchaField captcha={captcha} />

      <Button type="submit" size="lg" disabled={createMutation.isPending}>
        {createMutation.isPending ? t('form.submitting') : t('form.submit')}
      </Button>
      {gate.dialog}
    </form>
  );
}
