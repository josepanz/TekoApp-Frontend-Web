'use client';

import { Check, Tag, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiError } from '@/core/api-client/errors';
import { formatCurrency } from '@/lib/formatters';
import {
  useApplyPromotionMutation,
  useValidatePromotionMutation,
} from '../hooks';

export interface AppliedCoupon {
  code: string;
  discountAmount: number;
  finalAmount: number;
}

interface CouponBoxProps {
  serviceId: string;
  serviceAmount: number;
  applied: AppliedCoupon | null;
  onApplied: (coupon: AppliedCoupon) => void;
  onRemove: () => void;
  disabled?: boolean;
}

type Preview =
  | { kind: 'valid'; code: string; discountAmount: number }
  | { kind: 'invalid'; message: string };

// Cupón en el pago (W3b-6, referencia Rappi/Uber): primero se VALIDA con el `serviceId` (no consume
// el cupón, aplica las reglas por categoría/servicio y primer uso) y recién después se APLICA, que
// consume un uso y devuelve el monto final. El descuento se muestra en el desglose del pago.
export function CouponBox({
  serviceId,
  serviceAmount,
  applied,
  onApplied,
  onRemove,
  disabled,
}: CouponBoxProps) {
  const t = useTranslations('coupon');
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const validate = useValidatePromotionMutation();
  const apply = useApplyPromotionMutation();
  const busy = validate.isPending || apply.isPending;

  function describe(err: unknown) {
    return err instanceof ApiError ? err.message : t('unexpected');
  }

  async function onValidate() {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setPreview(null);
      setError(t('errors.required'));
      return;
    }
    setError(null);
    setPreview(null);
    try {
      const result = await validate.mutateAsync({
        code: trimmed,
        serviceAmount,
        serviceId,
      });
      setPreview(
        result.isValid
          ? {
              kind: 'valid',
              code: trimmed,
              discountAmount: result.discountAmount,
            }
          : { kind: 'invalid', message: result.message ?? t('invalidDefault') },
      );
    } catch (err) {
      setError(describe(err));
    }
  }

  async function onApply() {
    if (preview?.kind !== 'valid') return;
    setError(null);
    try {
      const result = await apply.mutateAsync({
        promotionCode: preview.code,
        serviceAmount,
        serviceId,
      });
      if (!result.success) {
        setPreview({
          kind: 'invalid',
          message: result.message ?? t('invalidDefault'),
        });
        return;
      }
      onApplied({
        code: preview.code,
        discountAmount: result.discountAmount,
        finalAmount: result.finalAmount,
      });
      setPreview(null);
      setCode('');
    } catch (err) {
      setError(describe(err));
    }
  }

  if (applied) {
    return (
      <div
        className="bg-muted/40 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
        data-testid="coupon-applied"
      >
        <span className="flex flex-wrap items-center gap-2 text-sm">
          <Badge>
            <Check />
            {t('applied')}
          </Badge>
          <strong>{applied.code}</strong>
          {t('saves', { amount: formatCurrency(applied.discountAmount) })}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={onRemove}
        >
          <X />
          {t('remove')}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2" data-testid="coupon-box">
      <Label htmlFor="coupon-code" className="flex items-center gap-1.5">
        <Tag className="size-4" aria-hidden />
        {t('label')}
      </Label>
      <div className="flex flex-wrap gap-2">
        <Input
          id="coupon-code"
          className="max-w-56"
          autoComplete="off"
          placeholder={t('placeholder')}
          value={code}
          disabled={disabled || busy}
          aria-invalid={!!error || preview?.kind === 'invalid'}
          onChange={(event) => {
            setCode(event.target.value);
            setPreview(null);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              void onValidate();
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={disabled || busy || code.trim() === ''}
          onClick={() => void onValidate()}
        >
          {validate.isPending ? t('validating') : t('validate')}
        </Button>
        {preview?.kind === 'valid' && (
          <Button
            type="button"
            disabled={disabled || busy}
            onClick={() => void onApply()}
          >
            {apply.isPending ? t('applying') : t('apply')}
          </Button>
        )}
      </div>
      {preview?.kind === 'valid' && (
        <p className="text-sm" role="status">
          {t('valid', {
            code: preview.code,
            amount: formatCurrency(preview.discountAmount),
          })}
        </p>
      )}
      {preview?.kind === 'invalid' && (
        <p className="text-destructive-text text-sm" role="alert">
          {preview.message}
        </p>
      )}
      {error && (
        <p className="text-destructive-text text-sm" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
