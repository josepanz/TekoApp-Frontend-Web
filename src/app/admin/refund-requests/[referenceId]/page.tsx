import { RefundRequestDetailView } from '@/features/refund-requests/components/refund-request-detail-view';
import { getTranslations } from 'next-intl/server';

export default async function RefundRequestDetailPage({
  params,
}: {
  params: Promise<{ referenceId: string }>;
}) {
  const { referenceId } = await params;
  const t = await getTranslations('pages.admin.refundRequests');

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        {t('title')}
      </h1>
      <RefundRequestDetailView referenceId={referenceId} />
    </div>
  );
}
