'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useCreateDialog } from '@/hooks/use-create-dialog';
import { RoleFormDialog } from './role-form-dialog';

export function NewRoleButton() {
  const t = useTranslations('pages.admin.rolesPermission');
  const dialog = useCreateDialog();

  return (
    <RoleFormDialog {...dialog} trigger={<Button>{t('newButton')}</Button>} />
  );
}
