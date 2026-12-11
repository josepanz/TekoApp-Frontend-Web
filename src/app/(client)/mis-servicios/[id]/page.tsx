import { ClientServiceView } from '@/features/my-services/components/client-service-view';
import { getTranslations } from 'next-intl/server';

export default async function MiServicioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations('pages.client.myServiceDetail');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t('title')}
        </h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>
      <ClientServiceView id={id} />
    </div>
  );
}
