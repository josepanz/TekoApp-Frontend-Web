import { ContractDetailView } from '@/features/contracts/components/contract-detail-view';
import { getTranslations } from 'next-intl/server';

export default async function MiContratoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations('pages.client.myContractDetail');
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t('title')}
        </h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>
      <ContractDetailView id={id} backHref="/mis-contratos" />
    </div>
  );
}
