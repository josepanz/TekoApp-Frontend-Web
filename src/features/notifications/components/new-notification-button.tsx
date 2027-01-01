'use client';

import { useCreateDialog } from '@/hooks/use-create-dialog';
import { NewNotificationDialog } from './new-notification-dialog';

export function NewNotificationButton() {
  return <NewNotificationDialog {...useCreateDialog()} />;
}
