import { DisputesQueueTable } from '@/features/disputes/components/disputes-queue-table';
import { getTranslations } from 'next-intl/server';

export default async function DisputesPage() {
  const t = await getTranslations('pages.admin.disputes');
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t('title')}
        </h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>
      <DisputesQueueTable />
    </div>
  );
}
