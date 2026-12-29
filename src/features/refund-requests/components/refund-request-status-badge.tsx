'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { RefundRequestStatus } from '../api';

const VARIANT = {
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'destructive',
  CANCELLED: 'secondary',
} as const;

export function RefundRequestStatusBadge({
  status,
}: {
  status: RefundRequestStatus;
}) {
  const t = useTranslations('refundRequests.status');
  return <Badge variant={VARIANT[status]}>{t(status)}</Badge>;
}
