'use client';

import { Monitor, Smartphone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { logout } from '@/features/auth/api';
import { useAppLocale } from '@/i18n/use-app-locale';
import { formatDateTime, formatRelativeTime } from '@/lib/formatters';
import {
  isCurrentSessionUnknownError,
  isSessionNotFoundError,
  type UserSession,
} from '../api';
import {
  useRevokeOtherSessionsMutation,
  useRevokeSessionMutation,
  useSessionsQuery,
} from '../hooks';
import { parseUserAgent } from '../user-agent';

/** Acción pendiente de confirmación: cerrar una sesión o todas las demás. */
type PendingAction = { type: 'one'; session: UserSession } | { type: 'others' };

export function SessionsList() {
  const t = useTranslations('sessions');
  const locale = useAppLocale();
  const router = useRouter();
  const query = useSessionsQuery();
  const revokeOne = useRevokeSessionMutation();
  const revokeOthers = useRevokeOtherSessionsMutation();
  const [action, setAction] = useState<PendingAction | null>(null);
  const [open, setOpen] = useState(false);
  const [currentUnknown, setCurrentUnknown] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const pending = revokeOne.isPending || revokeOthers.isPending || loggingOut;

  function deviceName(session: UserSession): string {
    const device = parseUserAgent(session.userAgent);
    return device ? t('deviceLabel', { ...device }) : t('unknownDevice');
  }

  function ask(next: PendingAction) {
    setAction(next);
    setOpen(true);
  }

  async function signOut() {
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      setLoggingOut(false);
      toast.error(t('error'));
      return;
    }
    router.push('/login');
    router.refresh();
  }

  function confirm() {
    if (!action) return;
    const close = () => setOpen(false);

    if (action.type === 'others') {
      revokeOthers.mutate(undefined, {
        onSuccess: ({ revoked }) => {
          toast.success(t('othersClosed', { count: revoked }));
        },
        onError: (error) => {
          if (isCurrentSessionUnknownError(error)) setCurrentUnknown(true);
          else toast.error(t('error'));
        },
        onSettled: close,
      });
      return;
    }

    // La sesión de este dispositivo se cierra con el logout de siempre.
    if (action.session.current) {
      void signOut();
      return;
    }

    revokeOne.mutate(action.session.id, {
      onSuccess: () => {
        toast.success(t('closed'));
      },
      onError: (error) => {
        if (isSessionNotFoundError(error)) toast.info(t('alreadyClosed'));
        else toast.error(t('error'));
      },
      onSettled: close,
    });
  }

  if (query.isPending) {
    return (
      <div className="flex flex-col gap-3" role="status">
        <span className="sr-only">{t('loading')}</span>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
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

  const sessions = query.data;
  const hasOthers = sessions.some((session) => !session.current);
  const isCurrentAction = action?.type === 'one' && action.session.current;

  return (
    <div className="flex flex-col gap-4">
      {currentUnknown && (
        <Alert variant="warning">
          <AlertTitle>{t('unknownCurrentTitle')}</AlertTitle>
          <AlertDescription>{t('unknownCurrentDescription')}</AlertDescription>
          <div className="mt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={loggingOut}
              onClick={() => void signOut()}
            >
              {t('signInAgain')}
            </Button>
          </div>
        </Alert>
      )}

      {sessions.length === 0 ? (
        <EmptyState title={t('empty')} />
      ) : (
        <ul className="flex flex-col gap-3" aria-label={t('listLabel')}>
          {sessions.map((session) => {
            const name = deviceName(session);
            const os = parseUserAgent(session.userAgent)?.os;
            const Icon =
              os === 'iOS' || os === 'Android' ? Smartphone : Monitor;
            return (
              <li
                key={session.id}
                className="bg-card flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 gap-3">
                  <Icon
                    className="text-muted-foreground mt-0.5 size-5 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">{name}</p>
                      {session.current && (
                        <Badge variant="success">{t('current')}</Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground text-xs break-all">
                      {session.ip
                        ? t('ip', { ip: session.ip })
                        : t('ipUnknown')}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {t('lastActivity')}{' '}
                      <time
                        dateTime={session.lastUsedAt}
                        title={formatDateTime(session.lastUsedAt, locale)}
                      >
                        {formatRelativeTime(session.lastUsedAt, locale)}
                      </time>
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="self-start sm:self-auto"
                  aria-label={t('closeLabel', { device: name })}
                  disabled={pending}
                  onClick={() => ask({ type: 'one', session })}
                >
                  {t('close')}
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      {hasOthers && (
        <Button
          variant="destructive"
          className="self-start"
          disabled={pending}
          onClick={() => ask({ type: 'others' })}
        >
          {t('closeOthers')}
        </Button>
      )}

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {action?.type === 'others'
                ? t('dialog.othersTitle')
                : isCurrentAction
                  ? t('dialog.currentTitle')
                  : t('dialog.oneTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {action?.type === 'others'
                ? t('dialog.othersDescription')
                : isCurrentAction
                  ? t('dialog.currentDescription')
                  : action &&
                    t('dialog.oneDescription', {
                      device: deviceName(action.session),
                    })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>
              {t('dialog.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={confirm}
            >
              {pending
                ? t('dialog.pending')
                : action?.type === 'others'
                  ? t('dialog.confirmOthers')
                  : t('dialog.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
