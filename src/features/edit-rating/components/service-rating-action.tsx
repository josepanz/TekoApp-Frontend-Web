'use client';

import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';
import { EDIT_WINDOW_MS, type Rating } from '../api';
import { useServiceRatingsQuery } from '../hooks';
import { EditRatingDialog } from './edit-rating-dialog';

interface ServiceRatingActionProps {
  serviceId: string;
  /** Qué calificación escribió quien mira: el cliente al profesional o el profesional al cliente. */
  authoredType: Rating['type'];
  /** Acción de "calificar" (se muestra solo si todavía no calificó). */
  children: ReactNode;
}

// Celda de acciones de un servicio COMPLETADO: si el usuario ya calificó muestra su calificación y
// "Editar" mientras dure la ventana de 24 h (después queda de solo lectura); si no, el botón de
// calificar. Un fallo al consultar no oculta "calificar": el backend rechaza el duplicado con 409.
export function ServiceRatingAction({
  serviceId,
  authoredType,
  children,
}: ServiceRatingActionProps) {
  const t = useTranslations('editRating');
  const { data, isPending } = useServiceRatingsQuery(serviceId);
  // `Date.now()` en el inicial lazy: se fija al montar, el render sigue siendo puro.
  const [mountedAt] = useState(() => Date.now());

  if (isPending) return null;
  const mine = data?.find((rating) => rating.type === authoredType);
  if (!mine) return <>{children}</>;

  const editable =
    mountedAt - new Date(mine.createdAt).getTime() < EDIT_WINDOW_MS;
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm" data-testid="my-service-rating">
        {t('yourRating', { rating: mine.rating.toFixed(1) })}
      </span>
      {editable ? (
        <EditRatingDialog rating={mine} serviceId={serviceId} />
      ) : (
        <span className="text-muted-foreground text-xs">{t('locked')}</span>
      )}
    </div>
  );
}
