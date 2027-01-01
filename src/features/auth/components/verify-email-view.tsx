'use client';

import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/core/api-client/errors';
import { useVerifyEmailQuery } from '../hooks';
import { useLinkToken } from '../use-link-token';
import { InvalidLink, LinkSuccess } from './link-states';

export function VerifyEmailView() {
  const t = useTranslations('auth.links.verify');
  const token = useLinkToken();
  const { isSuccess, isFetching, error, refetch } = useVerifyEmailQuery(token);

  if (!token || (error instanceof ApiError && error.status === 401)) {
    return <InvalidLink kind="verification" />;
  }

  if (isSuccess) {
    return (
      <LinkSuccess
        title={t('success.title')}
        description={t('success.description')}
      />
    );
  }

  if (error && !isFetching) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-heading text-xl font-semibold">{t('title')}</h1>
        <Alert variant="destructive">
          <AlertDescription>{t('error')}</AlertDescription>
        </Alert>
        <Button onClick={() => void refetch()}>{t('retry')}</Button>
      </div>
    );
  }

  return (
    <div role="status" className="flex flex-col items-center gap-3 text-center">
      <Loader2 className="text-primary size-10 animate-spin" aria-hidden />
      <p className="font-heading text-xl font-semibold">{t('loading')}</p>
    </div>
  );
}
