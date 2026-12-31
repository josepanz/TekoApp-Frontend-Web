import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  cancelPayment,
  createCheckoutSession,
  createPayment,
  createTip,
  exportPayments,
  getMyPayments,
  getPaymentById,
  getPaymentStatus,
  getPayments,
  getTipConfig,
  refundPayment,
  type CreatePaymentDto,
  type CreateTipDto,
  type ExportPaymentsParams,
  type GetPaymentsParams,
  type PaymentStatus,
  type RefundPaymentDto,
} from './api';
import { ApiError } from '@/core/api-client/errors';
import { triggerFileDownload } from '@/lib/trigger-file-download';

const PAYMENTS_QUERY_KEY = 'payments';
const TIP_CONFIG_QUERY_KEY = 'tip-config';

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export function usePaymentsQuery(params: GetPaymentsParams = {}) {
  return useQuery({
    queryKey: [PAYMENTS_QUERY_KEY, params],
    queryFn: () => getPayments(params),
  });
}

// `inline: true` explica el 403/404 en la propia pantalla (recibo, diálogos) en vez de tumbar la ruta
// con el error boundary global.
export function usePaymentDetailQuery(
  id: string,
  options: { inline?: boolean } = {},
) {
  return useQuery({
    queryKey: [PAYMENTS_QUERY_KEY, 'detail', id],
    queryFn: () => getPaymentById(id),
    ...(options.inline ? { throwOnError: false } : {}),
  });
}

export function useMyPaymentsQuery() {
  return useQuery({
    queryKey: [PAYMENTS_QUERY_KEY, 'me'],
    queryFn: () => getMyPayments(),
  });
}

export function useTipConfigQuery() {
  return useQuery({
    queryKey: [TIP_CONFIG_QUERY_KEY],
    queryFn: () => getTipConfig(),
  });
}

export function useCreateTipMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      paymentId,
      dto,
    }: {
      paymentId: string;
      dto: CreateTipDto;
    }) => createTip(paymentId, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [PAYMENTS_QUERY_KEY] });
      toast.success('¡Gracias! Tu propina se registró correctamente.');
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'No se pudo registrar la propina. Intentá de nuevo.',
        ),
      );
    },
  });
}

export function useRefundPaymentMutation() {
  const queryClient = useQueryClient();
  const t = useTranslations('payments.refund.outcome');

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: RefundPaymentDto }) =>
      refundPayment(id, dto),
    onSuccess: (payment) => {
      void queryClient.invalidateQueries({ queryKey: [PAYMENTS_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: ['manual-refunds'] });
      // El backend decide el método: la pasarela lo ejecuta (GATEWAY) o queda pendiente de
      // transferencia manual del staff (MANUAL / PENDING_MANUAL).
      if (payment.refund?.method === 'MANUAL') {
        toast.success(t('manual'));
      } else {
        toast.success(t('gateway'));
      }
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'No se pudo reembolsar el pago. Intentá de nuevo.',
        ),
      );
    },
  });
}

export function useCancelPaymentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelPayment(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [PAYMENTS_QUERY_KEY] });
      toast.success('El pago se canceló correctamente.');
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'No se pudo cancelar el pago. Intentá de nuevo.',
        ),
      );
    },
  });
}

// Dispara la descarga del CSV con los filtros activos de la tabla (nunca "exportar todo"
// ignorando el filtro visible) — ver `admin-data-export.md`.
export function useExportPaymentsMutation() {
  return useMutation({
    mutationFn: (params: ExportPaymentsParams) => exportPayments(params),
    onSuccess: ({ blob, filename }) => triggerFileDownload(blob, filename),
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          'No se pudo generar el archivo. Intentá de nuevo.',
        ),
      );
    },
  });
}

export function useCreatePaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      dto,
      captchaToken,
    }: {
      dto: CreatePaymentDto;
      captchaToken?: string;
    }) => createPayment(dto, captchaToken),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [PAYMENTS_QUERY_KEY] });
    },
  });
}

export function useCreateCheckoutSessionMutation() {
  return useMutation({
    mutationFn: ({
      paymentId,
      captchaToken,
    }: {
      paymentId: string;
      captchaToken?: string;
    }) => createCheckoutSession(paymentId, captchaToken),
  });
}

export const PAYMENT_STATUS_QUERY_KEY = 'payment-status';

// Polling del estado del pago (W3b-4): el evento del iframe es SOLO para la UI, la confirmación
// real es el estado del backend. Corta al llegar a un estado terminal o al pasar `timeoutMs`.
const TERMINAL_STATUSES = new Set<PaymentStatus>([
  'COMPLETED',
  'PAID',
  'FAILED',
  'CANCELLED',
  'REFUNDED',
  'PARTIAL_REFUNDED',
]);

export function isTerminalPaymentStatus(status: PaymentStatus): boolean {
  return TERMINAL_STATUSES.has(status);
}

export function usePaymentStatusPolling(
  paymentId: string,
  options: { enabled: boolean; intervalMs: number },
) {
  return useQuery({
    queryKey: [PAYMENT_STATUS_QUERY_KEY, paymentId],
    queryFn: () => getPaymentStatus(paymentId),
    enabled: options.enabled,
    throwOnError: false,
    refetchInterval: (query) =>
      query.state.data && isTerminalPaymentStatus(query.state.data.status)
        ? false
        : options.intervalMs,
  });
}
