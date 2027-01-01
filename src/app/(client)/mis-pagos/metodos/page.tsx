import { PaymentMethodsView } from '@/features/payment-methods/components/payment-methods-view';
import { getTranslations } from 'next-intl/server';

export default async function MetodosDePagoPage() {
  const t = await getTranslations('pages.client.paymentMethods');
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t('title')}
        </h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>
      <PaymentMethodsView />
    </div>
  );
}
