import { ChevronRight, MonitorSmartphone } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { buttonVariants } from '@/components/ui/button';

/** Acceso a "Dispositivos" desde el perfil. */
export function SessionsLinkCard() {
  const t = useTranslations('sessions');
  return (
    <div className="flex flex-col gap-2 rounded-lg border p-4">
      <p className="flex items-center gap-2 text-sm font-medium">
        <MonitorSmartphone className="size-4" aria-hidden="true" />
        {t('linkTitle')}
      </p>
      <p className="text-muted-foreground text-sm">{t('linkDescription')}</p>
      <Link
        href="/perfil/sesiones"
        className={buttonVariants({
          variant: 'outline',
          size: 'sm',
          className: 'self-start',
        })}
      >
        {t('linkAction')}
        <ChevronRight aria-hidden="true" />
      </Link>
    </div>
  );
}
