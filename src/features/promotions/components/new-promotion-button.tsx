'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useCreateDialog } from '@/hooks/use-create-dialog';
import { PromotionFormDialog } from './promotion-form-dialog';

export function NewPromotionButton() {
  const t = useTranslations('pages.admin.promotions');
  const dialog = useCreateDialog();

  return (
    <PromotionFormDialog
      {...dialog}
      trigger={<Button>{t('newButton')}</Button>}
    />
  );
}
