'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyClientServicesQuery } from '../hooks';
import type { Service } from '../api';

const STATUS_VARIANT: Record<
  Service['status'],
  'default' | 'secondary' | 'destructive'
> = {
  PENDING: 'secondary',
  ACCEPTED: 'secondary',
  IN_PROGRESS: 'default',
  COMPLETED: 'default',
  CANCELLED: 'destructive',
};

const RECENT_LIMIT = 3;

// "En curso" = el trabajo ya arrancó o ya tiene profesional asignado; entre varios, el más nuevo.
// Un PENDING sin profesional no es "en curso" todavía: aparece en los últimos servicios.
export function pickActiveService(services: Service[]): Service | undefined {
  const byNewest = [...services].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  return (
    byNewest.find((service) => service.status === 'IN_PROGRESS') ??
    byNewest.find((service) => service.status === 'ACCEPTED')
  );
}

function professionalName(service: Service): string | null {
  return service.professional
    ? `${service.professional.user.firstName} ${service.professional.user.lastName}`
    : null;
}

// Home del cliente (UI-WEB-007): servicio en curso + últimos servicios. Solo usa
// `GET services/my-services?role=client`, que ya consume "Mis servicios".
export function ClientHomeServices() {
  const t = useTranslations('pages.client.home.services');
  const tStatus = useTranslations('myServices.status');
  const { data, isPending, isError, refetch } = useMyClientServicesQuery({});

  if (isPending) {
    return <Skeleton className="h-40" />;
  }

  if (isError) {
    return (
      <Card>
        <EmptyState
          variant="error"
          title={t('loadError')}
          action={{ label: t('retry'), onClick: () => void refetch() }}
        />
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <EmptyState
          title={t('emptyTitle')}
          description={t('emptyDescription')}
        />
      </Card>
    );
  }

  const active = pickActiveService(data);
  const activeProfessional = active ? professionalName(active) : null;
  const recent = [...data]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((service) => service.referenceId !== active?.referenceId)
    .slice(0, RECENT_LIMIT);

  return (
    <div className="flex flex-col gap-6">
      {active && (
        <Card className="border-primary/40">
          <CardHeader>
            <CardDescription>{t('activeTitle')}</CardDescription>
            <CardTitle className="flex flex-wrap items-center gap-2">
              {active.title}
              <Badge variant={STATUS_VARIANT[active.status]}>
                {tStatus(active.status)}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-sm">
              {activeProfessional
                ? t('withProfessional', { name: activeProfessional })
                : t('noProfessional')}
            </p>
            <Button
              nativeButton={false}
              render={
                <Link href={`/mis-servicios/${active.referenceId}`}>
                  {t('viewService')}
                  <ArrowRight aria-hidden />
                </Link>
              }
            />
          </CardContent>
        </Card>
      )}

      {recent.length > 0 && (
        <section
          aria-labelledby="home-recent-services"
          className="flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="home-recent-services"
              className="font-heading text-lg font-semibold"
            >
              {t('recentTitle')}
            </h2>
            <Link
              href="/mis-servicios"
              className="text-primary text-sm underline-offset-4 hover:underline"
            >
              {t('viewAll')}
            </Link>
          </div>
          <ul className="flex flex-col gap-2">
            {recent.map((service) => (
              <li key={service.referenceId}>
                <Link
                  href={`/mis-servicios/${service.referenceId}`}
                  className="hover:bg-accent flex items-center justify-between gap-3 rounded-md border p-3 transition-colors"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">
                      {service.title}
                    </span>
                    <span className="text-muted-foreground truncate text-sm">
                      {professionalName(service) ?? t('noProfessional')}
                    </span>
                  </span>
                  <Badge variant={STATUS_VARIANT[service.status]}>
                    {tStatus(service.status)}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
