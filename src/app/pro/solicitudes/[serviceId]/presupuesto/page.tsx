import { ProBudgetScreen } from '@/features/budgets/components/pro-budget-screen';
import { getTranslations } from 'next-intl/server';

export default async function PresupuestoPage({
  params,
  searchParams,
}: {
  params: Promise<{ serviceId: string }>;
  searchParams: Promise<{ request?: string }>;
}) {
  const { serviceId } = await params;
  const { request } = await searchParams;
  const t = await getTranslations('pages.pro.budget');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t('title')}
        </h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>
      <ProBudgetScreen serviceId={serviceId} requestId={request} />
    </div>
  );
}
