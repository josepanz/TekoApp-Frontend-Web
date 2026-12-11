import { PaymentReceipt } from '@/features/payments/components/payment-receipt';
import { getTranslations } from 'next-intl/server';

export default async function ReciboPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations('pages.client.receipt');
  return (
    <div className="flex flex-col gap-6">
      <div className="print:hidden">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t('title')}
        </h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>
      <PaymentReceipt id={id} />
    </div>
  );
}
