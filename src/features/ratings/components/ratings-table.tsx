'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/data-table';
import { useAppLocale } from '@/i18n/use-app-locale';
import { useSessionScopeQuery } from '@/core/auth/hooks';
import { hasAnyPermission, PERMISSIONS } from '@/core/auth/permissions';
import { formatDate, formatShortReference } from '@/lib/formatters';
import { useRatingsQuery } from '../hooks';
import type { Rating } from '../api';

const TYPE_VARIANT: Record<Rating['type'], 'default' | 'secondary'> = {
  CLIENT_TO_PROFESSIONAL: 'default',
  PROFESSIONAL_TO_CLIENT: 'secondary',
};

// Gate client-side por permiso (`ratings.audit:read`/`admin:all`) — mismo patrón que
// `service-progress-section.tsx`: no pedimos el listado si el permiso no está asignado.
export function RatingsTable() {
  const { data: scope } = useSessionScopeQuery();
  const canView = hasAnyPermission(
    (scope?.permissions ?? []).map((permission) => permission.name),
    [PERMISSIONS.RATINGS.AUDIT_VIEW, PERMISSIONS.ADMIN.ALL],
  );

  if (!canView) {
    return null;
  }

  return <RatingsTableContent />;
}

function RatingsTableContent() {
  const t = useTranslations('ratings');
  const locale = useAppLocale();
  const { data, isPending, isError, refetch } = useRatingsQuery();

  const columns: ColumnDef<Rating, unknown>[] = [
    {
      id: 'user',
      header: t('table.user'),
      // "Anónimo" comunica una decisión del usuario (calificar sin identificarse) — no la
      // confundimos con "no teníamos el nombre". `RatingDetailResponseDTO.userName` (tarea 9 de
      // platform-hardening-2026-09, backend) ya trae el nombre real con el mismo criterio de
      // anonimato que `userReferenceId` (null solo para un viewer sin permiso de auditoría; para
      // admin/staff nunca es null). Por eso `isAnonymous` decide la etiqueta, no la nulidad del
      // id/nombre: si es anónima mostramos "Anónimo" aunque el backend nos haya mandado el
      // nombre real (admin lo tiene por auditoría, pero la UI respeta la elección de anonimato).
      // El fallback a la referencia abreviada/'—' es defensivo (no debería pasar para admin/staff hoy).
      cell: ({ row }) => {
        const { isAnonymous, userReferenceId, userName } = row.original;
        if (isAnonymous) {
          return t('table.anonymous');
        }
        return userName ?? formatShortReference(userReferenceId);
      },
    },
    {
      id: 'professional',
      header: t('table.professional'),
      cell: ({ row }) => {
        const { isAnonymous, professionalReferenceId, professionalName } =
          row.original;
        if (isAnonymous) {
          return t('table.anonymous');
        }
        return (
          professionalName ?? formatShortReference(professionalReferenceId)
        );
      },
    },
    {
      accessorKey: 'rating',
      header: t('table.rating'),
      cell: ({ row }) => row.original.rating.toFixed(1),
    },
    {
      accessorKey: 'type',
      header: t('table.type'),
      cell: ({ row }) => (
        <Badge variant={TYPE_VARIANT[row.original.type]}>
          {t(`type.${row.original.type}`)}
        </Badge>
      ),
    },
    {
      id: 'isReported',
      header: t('table.reported'),
      cell: ({ row }) =>
        row.original.isReported ? (
          <Badge variant="destructive">{t('table.reportedBadge')}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: 'review',
      header: t('table.review'),
      cell: ({ row }) => (
        <span className="line-clamp-2 max-w-xs text-sm">
          {row.original.review ?? '—'}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: t('table.date'),
      cell: ({ row }) => formatDate(row.original.createdAt, locale),
    },
  ];

  if (isPending || isError) {
    return (
      <DataTable
        columns={columns}
        data={[]}
        isLoading={isPending}
        isError={isError}
        errorMessage={t('table.loadError')}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <DataTable columns={columns} data={data} emptyMessage={t('table.empty')} />
  );
}
