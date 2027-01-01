import { CheckoutScreen } from '@/features/payments/components/checkout-screen';
import { getTranslations } from 'next-intl/server';

export default async function PagarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations('pages.client.checkout');
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t('title')}
        </h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>
      <CheckoutScreen serviceId={id} />
    </div>
  );
}
