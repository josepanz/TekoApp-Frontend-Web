'use client';

import { MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatDate } from '@/lib/formatters';
import {
  useProfessionalTracking,
  type SocketFactory,
  type TrackingStatus,
} from '../use-professional-tracking';

interface ProfessionalTrackingCardProps {
  /** `referenceId` (UUID) del profesional, para suscribirse. */
  professionalReferenceId: string;
  /** Id numérico (filtra los eventos emitidos); opcional si solo se conoce el UUID. */
  professionalId?: number;
  professionalName?: string;
  /** Solo para tests: doble del socket. */
  createSocket?: SocketFactory;
}

const STATUS_VARIANT: Record<
  TrackingStatus,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  connecting: 'secondary',
  live: 'default',
  forbidden: 'destructive',
  ended: 'outline',
  unavailable: 'destructive',
};

// Seguimiento en vivo de la posicion exacta del profesional. No hay clave de Google Maps en todos los
// entornos, asi que se muestran las coordenadas y un enlace al mapa en vez de un mapa embebido.
export function ProfessionalTrackingCard({
  professionalReferenceId,
  professionalId,
  professionalName,
  createSocket,
}: ProfessionalTrackingCardProps) {
  const t = useTranslations('tracking');
  const locale = useAppLocale();
  const { status, position } = useProfessionalTracking(
    { referenceId: professionalReferenceId, id: professionalId },
    createSocket,
  );

  return (
    <Card data-testid="tracking-card" data-status={status}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>
            <MapPin className="mr-1 inline size-4" aria-hidden="true" />
            {t('title')}
          </CardTitle>
          <Badge variant={STATUS_VARIANT[status]} data-testid="tracking-status">
            {t(`status.${status}`)}
          </Badge>
        </div>
        <CardDescription>
          {professionalName
            ? t('description', { name: professionalName })
            : t('descriptionAnonymous')}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-sm">
        {position ? (
          <>
            <p data-testid="tracking-position">
              {t('position', {
                lat: position.latitude.toFixed(5),
                lng: position.longitude.toFixed(5),
              })}
            </p>
            <p className="text-muted-foreground text-xs">
              {t('updatedAt', { date: formatDate(position.timestamp, locale) })}
            </p>
            <a
              className="text-primary w-fit underline"
              href={`https://www.google.com/maps?q=${position.latitude},${position.longitude}`}
              target="_blank"
              rel="noreferrer"
            >
              {t('openMap')}
            </a>
          </>
        ) : (
          <p className="text-muted-foreground" data-testid="tracking-hint">
            {t(`hint.${status}`)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
