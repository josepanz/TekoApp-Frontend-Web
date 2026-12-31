'use client';

import { ShieldCheck, ShieldOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatDate } from '@/lib/formatters';
import { mfaErrorMessage } from '../errors';
import {
  useMfaStatusQuery,
  useRegenerateRecoveryCodesMutation,
} from '../hooks';
import { DisableForm } from './disable-form';
import { EnrollFlow } from './enroll-flow';
import { RecoveryCodesPanel } from './recovery-codes-panel';
import { TotpCodeForm } from './totp-code-form';

type View =
  | { name: 'status' }
  | { name: 'enroll' }
  | { name: 'disable' }
  | { name: 'regenerate' }
  // Los códigos viven solo acá, en memoria, hasta que se confirma que se guardaron.
  | { name: 'codes'; codes: string[] };

const card = 'bg-card flex flex-col gap-4 rounded-lg border p-4';

export function MfaSettings() {
  const t = useTranslations('mfa');
  const locale = useAppLocale();
  const query = useMfaStatusQuery();
  const regenerate = useRegenerateRecoveryCodesMutation();
  const [view, setView] = useState<View>({ name: 'status' });
  const showStatus = () => {
    regenerate.reset();
    setView({ name: 'status' });
  };
  const showCodes = (codes: string[]) => setView({ name: 'codes', codes });

  if (view.name === 'codes') {
    return (
      <div className={card}>
        <RecoveryCodesPanel codes={view.codes} onDone={showStatus} />
      </div>
    );
  }

  if (query.isPending) {
    return (
      <div className="flex flex-col gap-3" role="status">
        <span className="sr-only">{t('loading')}</span>
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <EmptyState
        variant="error"
        title={t('loadError')}
        action={{ label: t('retry'), onClick: () => void query.refetch() }}
      />
    );
  }

  const { enabled, enabledAt, recoveryCodesRemaining } = query.data;

  if (view.name === 'enroll') {
    return (
      <div className={card}>
        <h2 className="font-heading text-lg font-semibold">
          {t('enroll.title')}
        </h2>
        <EnrollFlow onEnabled={showCodes} onCancel={showStatus} />
      </div>
    );
  }

  if (view.name === 'disable' && enabled) {
    return (
      <div className={card}>
        <h2 className="font-heading text-lg font-semibold">
          {t('disable.title')}
        </h2>
        <DisableForm onDone={showStatus} onCancel={showStatus} />
      </div>
    );
  }

  if (view.name === 'regenerate' && enabled) {
    return (
      <div className={card}>
        <h2 className="font-heading text-lg font-semibold">
          {t('regenerate.title')}
        </h2>
        <p className="text-muted-foreground text-sm">{t('regenerate.hint')}</p>
        <TotpCodeForm
          submitLabel={t('regenerate.confirm')}
          pending={regenerate.isPending}
          error={mfaErrorMessage(t, regenerate.error)}
          onSubmit={(code) =>
            regenerate.mutate(code, {
              onSuccess: ({ recoveryCodes }) => {
                regenerate.reset();
                showCodes(recoveryCodes);
              },
            })
          }
          onCancel={showStatus}
        />
      </div>
    );
  }

  const Icon = enabled ? ShieldCheck : ShieldOff;
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2">
        <Icon
          className="text-muted-foreground size-5 shrink-0"
          aria-hidden="true"
        />
        <h2 className="text-sm font-medium">{t('statusTitle')}</h2>
        <Badge variant={enabled ? 'success' : 'secondary'}>
          {enabled ? t('enabled') : t('disabled')}
        </Badge>
      </div>
      {enabled ? (
        <>
          <div className="text-muted-foreground flex flex-col gap-1 text-sm">
            {enabledAt && (
              <p>
                {t('enabledSince')}{' '}
                <time dateTime={enabledAt}>
                  {formatDate(enabledAt, locale)}
                </time>
              </p>
            )}
            <p>{t('remaining', { count: recoveryCodesRemaining })}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => setView({ name: 'regenerate' })}
            >
              {t('regenerate.action')}
            </Button>
            <Button
              variant="destructive"
              onClick={() => setView({ name: 'disable' })}
            >
              {t('disable.action')}
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-muted-foreground text-sm">{t('disabledHint')}</p>
          <Button
            className="self-start"
            onClick={() => setView({ name: 'enroll' })}
          >
            {t('enroll.action')}
          </Button>
        </>
      )}
    </div>
  );
}
