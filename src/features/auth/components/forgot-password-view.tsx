'use client';

import { useTranslations } from 'next-intl';
import { LoginLink } from './link-states';
import { RequestLinkForm } from './request-link-form';

export function ForgotPasswordView() {
  const t = useTranslations('auth.links.forgot');
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-xl font-semibold">{t('title')}</h1>
        <p className="text-muted-foreground text-sm">{t('description')}</p>
      </div>
      <RequestLinkForm kind="reset" submitLabel={t('submit')} />
      <div className="text-center">
        <LoginLink />
      </div>
    </div>
  );
}
