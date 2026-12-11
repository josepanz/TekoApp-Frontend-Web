'use client';

import { HandCoins } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/formatters';
import type { Payment } from '../api';
import { useCreateTipMutation, useTipConfigQuery } from '../hooks';

// Solo un pago ya cobrado y sin propina previa acepta una (mismo criterio que `TipsService`).
const TIPPABLE = new Set(['PAID', 'COMPLETED']);

type Selection =
  { mode: 'PERCENTAGE'; percentage: number } | { mode: 'FREE' } | null;

// Propina post-servicio (W3b-8, referencia Uber): chips de porcentaje sugerido con el monto ya
// calculado sobre el servicio, o un monto libre. `FIXED` existe en el backend pero no tiene config de
// montos preestablecidos (mismo alcance que Mobile). Se usa en el hub del servicio y en el recibo.
export function TipCard({ payment }: { payment: Payment }) {
  const t = useTranslations('tip');
  const { data: config, isPending, isError, refetch } = useTipConfigQuery();
  const mutation = useCreateTipMutation();
  const [selection, setSelection] = useState<Selection>(null);
  const [free, setFree] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (payment.tip) {
    return (
      <Card data-testid="tip-given">
        <CardContent className="flex items-center gap-2 text-sm">
          <HandCoins className="text-primary size-4" aria-hidden />
          {t('given', {
            amount: formatCurrency(
              payment.tip.amount,
              payment.tip.currencyCode,
            ),
          })}
        </CardContent>
      </Card>
    );
  }
  if (!TIPPABLE.has(payment.status)) return null;
  if (isPending) return <Skeleton className="h-40" />;
  if (isError) {
    return (
      <EmptyState
        variant="error"
        title={t('loadError')}
        action={{ label: t('retry'), onClick: () => void refetch() }}
      />
    );
  }
  if (!config.isEnabled) return null;

  const base = Number(payment.amount);

  function submit() {
    setError(null);
    if (!selection) {
      setError(t('errors.choose'));
      return;
    }
    if (selection.mode === 'PERCENTAGE') {
      mutation.mutate({
        paymentId: payment.referenceId,
        dto: { mode: 'PERCENTAGE', percentage: selection.percentage },
      });
      return;
    }
    const amount = Number(free);
    if (!Number.isFinite(amount) || amount < 1) {
      setError(t('errors.amount'));
      return;
    }
    mutation.mutate({
      paymentId: payment.referenceId,
      dto: { mode: 'FREE', amount },
    });
  }

  return (
    <Card data-testid="tip-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HandCoins className="size-4" aria-hidden />
          {t('title')}
        </CardTitle>
        <CardDescription>
          {config.isMandatory ? t('mandatory') : t('description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={t('percentages')}
        >
          {config.suggestedPercentages.map((percentage) => {
            const active =
              selection?.mode === 'PERCENTAGE' &&
              selection.percentage === percentage;
            return (
              <Button
                key={percentage}
                type="button"
                variant={active ? 'default' : 'outline'}
                aria-pressed={active}
                onClick={() => {
                  setSelection({ mode: 'PERCENTAGE', percentage });
                  setError(null);
                }}
              >
                {percentage}% · {formatCurrency((base * percentage) / 100)}
              </Button>
            );
          })}
        </div>
        {config.allowFreeAmount && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tip-card-free">{t('free')}</Label>
            <Input
              id="tip-card-free"
              className="max-w-56"
              type="number"
              min={1}
              inputMode="numeric"
              value={free}
              aria-invalid={!!error && selection?.mode === 'FREE'}
              onChange={(event) => {
                setFree(event.target.value);
                setSelection(event.target.value ? { mode: 'FREE' } : null);
                setError(null);
              }}
            />
          </div>
        )}
        {error && (
          <p className="text-destructive-text text-sm" role="alert">
            {error}
          </p>
        )}
        <Button
          className="w-fit"
          disabled={mutation.isPending}
          onClick={submit}
        >
          {mutation.isPending ? t('submitting') : t('submit')}
        </Button>
      </CardContent>
    </Card>
  );
}
