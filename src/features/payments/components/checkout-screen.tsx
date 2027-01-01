'use client';

import { ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/core/api-client/errors';
import { captchaModeFor } from '@/core/captcha/types';
import { useCaptchaConfig } from '@/features/auth/captcha/captcha-context';
import { CaptchaField } from '@/features/auth/captcha/captcha-field';
import { captchaErrorKey } from '@/features/auth/captcha/errors';
import { useCaptcha } from '@/features/auth/captcha/use-captcha';
import { useClientServiceQuery } from '@/features/my-services/hooks';
import {
  CouponBox,
  type AppliedCoupon,
} from '@/features/promotions/components/coupon-box';
import { formatCurrency } from '@/lib/formatters';
import type { CheckoutSession, Payment } from '../api';
import {
  useCreateCheckoutSessionMutation,
  useCreatePaymentMutation,
  useMyPaymentsQuery,
} from '../hooks';
import { CheckoutFrame } from './checkout-frame';

interface ActiveCheckout {
  payment: Payment;
  session: CheckoutSession;
  // Cambia en cada intento: fuerza un iframe y un form nuevos (token de un solo uso).
  attempt: number;
}

interface CheckoutScreenProps {
  serviceId: string;
  pollIntervalMs?: number;
  pollTimeoutMs?: number;
}

const PAID_STATUSES = new Set<Payment['status']>([
  'COMPLETED',
  'PAID',
  'REFUNDED',
  'PARTIAL_REFUNDED',
]);

// Pagar con el checkout embebido (W3b-4): `/mis-servicios/[id]/pagar`. Un servicio que todavía no
// está COMPLETED queda bloqueado con un mensaje claro (el backend responde 409 si se fuerza).
export function CheckoutScreen({
  serviceId,
  pollIntervalMs,
  pollTimeoutMs,
}: CheckoutScreenProps) {
  const t = useTranslations('checkout');
  const tCaptcha = useTranslations('auth.captcha');
  const captcha = useCaptcha('payment');
  const needsCaptcha = captchaModeFor(useCaptchaConfig(), 'payment') !== 'off';
  const {
    data: service,
    isPending: servicePending,
    isError: serviceError,
    refetch: refetchService,
  } = useClientServiceQuery(serviceId);
  const {
    data: payments,
    isPending: paymentsPending,
    refetch: refetchPayments,
  } = useMyPaymentsQuery();
  const createPayment = useCreatePaymentMutation();
  const createSession = useCreateCheckoutSessionMutation();
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [checkout, setCheckout] = useState<ActiveCheckout | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  // Guard síncrono contra el doble click (el estado `starting` llega un render tarde).
  const startingRef = useRef(false);
  const attemptRef = useRef(0);

  if (servicePending || paymentsPending) {
    return <Skeleton className="h-96 max-w-3xl" />;
  }
  if (serviceError || !service) {
    return (
      <EmptyState
        variant="error"
        title={t('loadError')}
        action={{ label: t('retry'), onClick: () => void refetchService() }}
      />
    );
  }

  const amount = Number(service.finalAmount ?? service.totalAmount ?? 0);
  // Con cupón aplicado se muestra el monto final con descuento. El monto REAL lo calcula el backend
  // (DEF-BE-058: precio acordado del servicio menos el descuento del cupón aplicado, que se
  // identifica con `promotionCode`; ya no se manda `amount`). El monto de un pago es inmutable
  // (409 PAYMENT_AMOUNT_IMMUTABLE), así que el cupón solo se puede aplicar ANTES de crear el pago.
  // Un pago FAILED/CANCELLED ya no bloquea: se crea uno nuevo (DEF-BE-055).
  const effectiveAmount = coupon ? coupon.finalAmount : amount;
  const servicePayments = (payments ?? []).filter(
    (payment) => payment.serviceId === service.referenceId,
  );
  const paid = servicePayments.find((payment) =>
    PAID_STATUSES.has(payment.status),
  );
  const pending = servicePayments.find(
    (payment) => payment.status === 'PENDING',
  );

  const back = (
    <Button
      variant="ghost"
      size="sm"
      className="w-fit"
      nativeButton={false}
      render={
        <Link href={`/mis-servicios/${serviceId}`}>
          <ArrowLeft />
          {t('back')}
        </Link>
      }
    />
  );

  if (service.status !== 'COMPLETED') {
    return (
      <div className="flex max-w-3xl flex-col gap-4">
        {back}
        <Card data-testid="checkout-blocked">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <Lock className="text-muted-foreground size-8" aria-hidden />
            <p className="font-heading text-lg font-semibold">
              {t('blocked.title')}
            </p>
            <p className="text-muted-foreground max-w-md text-sm" role="status">
              {t('blocked.description', {
                status: t(`status.${service.status}`),
              })}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (paid && !checkout) {
    return (
      <div className="flex max-w-3xl flex-col gap-4">
        {back}
        <Card data-testid="checkout-already-paid">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="font-heading text-lg font-semibold">
              {t('alreadyPaid.title')}
            </p>
            <p className="text-muted-foreground text-sm">
              {t('alreadyPaid.description')}
            </p>
            <Button
              nativeButton={false}
              render={
                <Link href={`/mis-pagos/${paid.referenceId}`}>
                  {t('alreadyPaid.receipt')}
                </Link>
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  async function start() {
    if (startingRef.current || !service) return;
    startingRef.current = true;
    setStarting(true);
    setErrorMessage(null);
    const token = captcha.takeToken();
    try {
      // Reutiliza el pago PENDING del servicio (un solo pago activo por usuario y servicio).
      const fresh = (await refetchPayments()).data ?? [];
      let payment = fresh.find(
        (p) => p.serviceId === service.referenceId && p.status === 'PENDING',
      );
      const reused = payment !== undefined;
      if (!payment) {
        if (!service.professional) throw new Error(t('errors.noProfessional'));
        payment = await createPayment.mutateAsync({
          dto: {
            serviceId: service.referenceId,
            professionalId: service.professional.referenceId,
            promotionCode: coupon?.code,
            currencyCode: 'PYG',
            paymentMethod: 'CREDIT_CARD',
            paymentProvider: 'DINELCO',
            isRecurring: false,
          },
          captchaToken: token,
        });
      }
      const session = await createSession.mutateAsync({
        paymentId: payment.referenceId,
        // El token es de un solo uso: con un pago recién creado ya se gastó en el alta.
        captchaToken: reused ? token : undefined,
      });
      attemptRef.current += 1;
      setCheckout({ payment, session, attempt: attemptRef.current });
    } catch (error) {
      const captchaKey = captchaErrorKey(error);
      setErrorMessage(
        captchaKey ? tCaptcha(captchaKey) : describeError(error, t),
      );
      void refetchPayments();
    } finally {
      captcha.reset();
      startingRef.current = false;
      setStarting(false);
    }
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      {back}
      <Card>
        <CardHeader>
          <CardTitle>{service.title}</CardTitle>
          <CardDescription>
            {service.professional
              ? `${service.professional.user.firstName} ${service.professional.user.lastName}`
              : null}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <PaymentBreakdown
            serviceAmount={amount}
            discount={coupon?.discountAmount ?? 0}
            couponCode={coupon?.code}
            payment={checkout?.payment ?? pending}
          />

          {!checkout && pending && (
            <p
              className="text-muted-foreground text-sm"
              data-testid="coupon-locked"
            >
              {t('summary.couponLocked')}
            </p>
          )}

          {!checkout && !pending && (
            <CouponBox
              serviceId={service.referenceId}
              serviceAmount={amount}
              applied={coupon}
              onApplied={setCoupon}
              onRemove={() => setCoupon(null)}
              disabled={starting}
            />
          )}

          {checkout ? (
            <CheckoutFrame
              key={`${checkout.payment.referenceId}-${checkout.attempt}`}
              paymentId={checkout.payment.referenceId}
              amount={checkout.payment.totalAmount}
              currencyCode={checkout.payment.currencyCode}
              session={checkout.session}
              onRetry={() => {
                setCheckout(null);
                // Con captcha no se reintenta solo: hace falta un token nuevo del widget.
                if (!needsCaptcha) void start();
              }}
              pollIntervalMs={pollIntervalMs}
              pollTimeoutMs={pollTimeoutMs}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {pending && (
                <p className="text-muted-foreground text-sm" role="status">
                  {t('summary.pendingHint')}
                </p>
              )}
              {errorMessage && (
                <p className="text-destructive-text text-sm" role="alert">
                  {errorMessage}
                </p>
              )}
              <CaptchaField captcha={captcha} />
              <Button
                className="w-fit"
                disabled={starting || effectiveAmount <= 0}
                onClick={() => void start()}
              >
                {starting
                  ? t('summary.starting')
                  : pending
                    ? t('summary.continue', {
                        amount: formatCurrency(pending.totalAmount),
                      })
                    : t('summary.pay', {
                        amount: formatCurrency(effectiveAmount),
                      })}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function describeError(
  error: unknown,
  t: (
    key:
      'errors.gatewayNotConfigured' | 'errors.notPending' | 'errors.unexpected',
  ) => string,
): string {
  if (error instanceof ApiError) {
    if (error.status === 503) return t('errors.gatewayNotConfigured');
    if (error.status === 409 && error.errorCode === 'PAYMENT_NOT_PENDING') {
      return t('errors.notPending');
    }
    return error.message;
  }
  return error instanceof Error ? error.message : t('errors.unexpected');
}

// Desglose del cobro: la pasarela cobra `totalAmount` (monto + comisión de plataforma + costos), no
// solo el monto del servicio — se muestra antes de pagar para que no sorprenda.
function PaymentBreakdown({
  serviceAmount,
  discount,
  couponCode,
  payment,
}: {
  serviceAmount: number;
  discount: number;
  couponCode?: string;
  payment?: Payment;
}) {
  const t = useTranslations('checkout.summary');
  const extra = payment
    ? [
        { key: 'platformFee', value: payment.platformFee },
        { key: 'fee', value: payment.fee },
        { key: 'tax', value: payment.tax },
      ].filter((line) => Number(line.value) > 0)
    : [];
  return (
    <div className="flex flex-col gap-1">
      <dl
        className="flex flex-col gap-1 text-sm"
        data-testid="payment-breakdown"
      >
        <div className="flex items-center justify-between">
          <dt>{t('amount')}</dt>
          <dd>{formatCurrency(serviceAmount)}</dd>
        </div>
        {discount > 0 && (
          <div
            className="flex items-center justify-between"
            data-testid="coupon-discount"
          >
            <dt>{t('discount', { code: couponCode ?? '' })}</dt>
            <dd>−{formatCurrency(discount)}</dd>
          </div>
        )}
        {extra.map((line) => (
          <div
            key={line.key}
            className="text-muted-foreground flex items-center justify-between"
          >
            <dt>{t(line.key as 'platformFee' | 'fee' | 'tax')}</dt>
            <dd>{formatCurrency(Number(line.value))}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between border-t pt-2">
          <dt className="font-medium">{t('total')}</dt>
          <dd className="font-heading text-2xl font-semibold">
            {payment
              ? formatCurrency(payment.totalAmount)
              : formatCurrency(serviceAmount - discount)}
          </dd>
        </div>
      </dl>
      {!payment && (
        <p className="text-muted-foreground text-xs">{t('feeNote')}</p>
      )}
    </div>
  );
}
