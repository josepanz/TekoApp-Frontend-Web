'use client';

import { useQueryClient } from '@tanstack/react-query';
import { CircleAlert, CircleCheck, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/formatters';
import type { CheckoutSession } from '../api';
import { usePaymentStatusPolling } from '../hooks';

const DEFAULT_POLL_INTERVAL_MS = 2_000;
const DEFAULT_POLL_TIMEOUT_MS = 60_000;

type Phase = 'checkout' | 'processing' | 'timeout' | 'rejected';

interface CheckoutEventData {
  paymentStatus?: unknown;
  data?: { message?: unknown } | null;
}

interface CheckoutFrameProps {
  paymentId: string;
  amount: number;
  currencyCode: string;
  session: CheckoutSession;
  // "Intentar de nuevo" tras un rechazo: el padre pide una sesión nueva (el token no se reutiliza).
  onRetry: () => void;
  pollIntervalMs?: number;
  pollTimeoutMs?: number;
}

// Checkout embebido (W3b-4, Dinelco Checkout v2): iframe + form POST con el JWT + postMessage +
// polling del estado. Reglas de openspec/ecosystem/dinelco-checkout-spec.md: se valida `event.origin` contra el
// `checkoutOrigin` que da el backend (nunca hardcodeado), el evento es SOLO para la UI y la
// confirmación real es `GET /payments/:id/status` hasta COMPLETED o FAILED.
export function CheckoutFrame({
  paymentId,
  amount,
  currencyCode,
  session,
  onRetry,
  pollIntervalMs = DEFAULT_POLL_INTERVAL_MS,
  pollTimeoutMs = DEFAULT_POLL_TIMEOUT_MS,
}: CheckoutFrameProps) {
  const t = useTranslations('checkout.frame');
  const queryClient = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);
  const [phase, setPhase] = useState<Phase>('checkout');
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [rejectMessage, setRejectMessage] = useState<string | null>(null);
  // Cada "Reintentar" reinicia el temporizador del polling.
  const [pollRound, setPollRound] = useState(0);

  // Submit del form al montar: el POST abre el checkout dentro del iframe (`target`).
  useEffect(() => {
    formRef.current?.submit();
  }, [session.sessionId]);

  useEffect(() => {
    function onMessage(event: MessageEvent<CheckoutEventData | null>) {
      if (event.origin !== session.checkoutOrigin) return;
      const payload = event.data;
      if (!payload || typeof payload !== 'object') return;
      if (payload.paymentStatus === 'payment.success') {
        setPhase((current) =>
          current === 'checkout' ? 'processing' : current,
        );
      } else if (payload.paymentStatus === 'payment.failed') {
        const message = payload.data?.message;
        setRejectMessage(typeof message === 'string' ? message : null);
        setPhase((current) => (current === 'checkout' ? 'rejected' : current));
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [session.checkoutOrigin]);

  const polling = phase === 'processing' || phase === 'rejected';
  const { data: status, isError } = usePaymentStatusPolling(paymentId, {
    enabled: polling,
    intervalMs: pollIntervalMs,
  });
  const backendStatus = status?.status;
  const completed =
    backendStatus === 'COMPLETED' ||
    backendStatus === 'PAID' ||
    backendStatus === 'REFUNDED' ||
    backendStatus === 'PARTIAL_REFUNDED';
  const failed = backendStatus === 'FAILED' || backendStatus === 'CANCELLED';

  // Timeout del polling: pasado el plazo sin estado terminal se avisa y se ofrece reintentar.
  useEffect(() => {
    if (phase !== 'processing') return;
    const timer = setTimeout(() => setPhase('timeout'), pollTimeoutMs);
    return () => clearTimeout(timer);
  }, [phase, pollTimeoutMs, pollRound]);

  useEffect(() => {
    if (completed || failed) {
      void queryClient.invalidateQueries({ queryKey: ['payments'] });
      void queryClient.invalidateQueries({ queryKey: ['services'] });
    }
  }, [completed, failed, queryClient]);

  if (completed) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 py-8 text-center"
        data-testid="checkout-completed"
      >
        <CircleCheck className="text-primary size-10" aria-hidden />
        <p className="font-heading text-xl font-semibold">{t('paid.title')}</p>
        <p className="text-muted-foreground text-sm">
          {t('paid.description', {
            amount: formatCurrency(amount, currencyCode),
          })}
        </p>
        <Button
          nativeButton={false}
          render={
            <Link href={`/mis-pagos/${paymentId}`}>{t('paid.receipt')}</Link>
          }
        />
      </div>
    );
  }

  if (failed || phase === 'rejected') {
    const message =
      failed && status?.failureReason ? status.failureReason : rejectMessage;
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 py-8 text-center"
        data-testid="checkout-failed"
      >
        <CircleAlert className="text-destructive size-10" aria-hidden />
        <p className="font-heading text-xl font-semibold">
          {t('failed.title')}
        </p>
        <p className="text-muted-foreground text-sm">
          {message ?? t('failed.description')}
        </p>
        <Button onClick={onRetry}>{t('failed.retry')}</Button>
      </div>
    );
  }

  if (phase === 'timeout') {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 py-8 text-center"
        data-testid="checkout-timeout"
      >
        <Loader2 className="text-muted-foreground size-10" aria-hidden />
        <p className="font-heading text-xl font-semibold">
          {t('timeout.title')}
        </p>
        <p className="text-muted-foreground max-w-md text-sm">
          {t('timeout.description')}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              setPollRound((round) => round + 1);
              setPhase('processing');
            }}
          >
            {t('timeout.retry')}
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/mis-pagos">{t('timeout.myPayments')}</Link>}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <form
        ref={formRef}
        method="POST"
        target="dinelcoCheckout"
        action={session.checkoutFormAction}
        className="hidden"
      >
        <input type="hidden" name="JWT" value={session.integrityToken} />
      </form>

      {phase === 'processing' ? (
        <div
          role="status"
          className="flex flex-col items-center gap-3 py-8 text-center"
          data-testid="checkout-processing"
        >
          <Loader2 className="text-primary size-10 animate-spin" aria-hidden />
          <p className="font-heading text-xl font-semibold">
            {t('processing.title')}
          </p>
          <p className="text-muted-foreground text-sm">
            {t('processing.description')}
          </p>
          {isError && (
            <p className="text-muted-foreground text-xs">
              {t('processing.statusError')}
            </p>
          )}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">{t('hint')}</p>
      )}

      {/* El iframe queda montado durante el procesamiento (oculto) para no perder la sesión. */}
      <div
        className={phase === 'checkout' ? 'relative' : 'hidden'}
        data-visual-mask
      >
        {!iframeLoaded && (
          <Skeleton className="absolute inset-0 h-full min-h-[480px] w-full" />
        )}
        <iframe
          name="dinelcoCheckout"
          title={t('iframeTitle')}
          className="min-h-[480px] w-full rounded-lg border"
          allow="payment"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-top-navigation-by-user-activation"
          onLoad={() => setIframeLoaded(true)}
        />
      </div>
    </div>
  );
}
