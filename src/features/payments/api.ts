import {
  apiFetch,
  downloadFile,
  type DownloadedFile,
} from '@/core/api-client/client';
import { captchaHeaders } from '@/core/captcha/header';
import type { components, operations } from '@/core/api-client/types.generated';

export type Payment = components['schemas']['PaymentDetailResponseDTO'];
export type PaymentStatus = Payment['status'];
export type RefundPaymentDto = components['schemas']['RefundPaymentDto'];
export type Tip = components['schemas']['TipResponseDTO'];
export type TipMode = Tip['mode'];
export type TipConfig = components['schemas']['TipConfigResponseDTO'];

export interface CreateTipDto {
  mode: TipMode;
  percentage?: number;
  amount?: number;
}

export interface GetPaymentsParams {
  userReferenceId?: string;
  professionalReferenceId?: string;
  status?: PaymentStatus;
}

// GET /payments devuelve un array plano (PaymentDetailResponseDTO[]), a diferencia de /users que
// pagina con { data, pagination } — no envolver ni inventar un wrapper que el backend no manda.
export function getPayments(
  params: GetPaymentsParams = {},
): Promise<Payment[]> {
  const query = new URLSearchParams();
  if (params.userReferenceId) {
    query.set('userReferenceId', params.userReferenceId);
  }
  if (params.professionalReferenceId) {
    query.set('professionalReferenceId', params.professionalReferenceId);
  }
  if (params.status !== undefined) {
    query.set('status', params.status);
  }
  const queryString = query.toString();
  return apiFetch<Payment[]>(
    `admin/payments${queryString ? `?${queryString}` : ''}`,
  );
}

// POST /payments/{id}/refund exige body (RefundPaymentDto: amount + reason obligatorios).
export function refundPayment(
  id: string,
  dto: RefundPaymentDto,
): Promise<Payment> {
  return apiFetch<Payment>(`admin/payments/${id}/refund`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

// POST /payments/{id}/cancel no acepta body (requestBody?: never en el Swagger generado).
export function cancelPayment(id: string): Promise<Payment> {
  return apiFetch<Payment>(`payments/${id}/cancel`, {
    method: 'POST',
  });
}

// GET /payments/{id} (PaymentController_findOne) — mismo DTO plano que /payments (sin objetos
// user/professional/service anidados, solo las FK sueltas). El backend valida que el pago sea
// del usuario autenticado (o que tenga PERMISSIONS.PAYMENTS.AUDIT_VIEW/PERMISSIONS.ADMIN.ALL) —
// ver `getPaymentByIdForViewer` en TekoApp-Backend.
export function getPaymentById(id: string): Promise<Payment> {
  return apiFetch<Payment>(`payments/${id}`);
}

// GET /payments/me — pagos propios del usuario autenticado, resuelto server-side desde el token
// (nunca un userId de query param) — es lo que consume el modo cliente de este portal.
export function getMyPayments(): Promise<Payment[]> {
  return apiFetch<Payment[]>('payments/me');
}

export function getTipConfig(): Promise<TipConfig> {
  return apiFetch<TipConfig>('tips/config');
}

export function createTip(paymentId: string, dto: CreateTipDto): Promise<Tip> {
  return apiFetch<Tip>(`payments/${paymentId}/tip`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

// GET /admin/payments/export (AdminPaymentsController_export) — CSV solamente, sin paginar
// (mismos filtros que /admin/payments, sin page/pageSize). Gateado por
// PAYMENTS.AUDIT_VIEW/ADMIN.ALL en el backend, igual que el listado. El backend responde un
// StreamableFile (sin envelope {success,data}), por eso usa `downloadFile` y no `apiFetch`.
export type ExportPaymentsParams = NonNullable<
  operations['AdminPaymentsController_export']['parameters']['query']
>;

export function exportPayments(
  params: ExportPaymentsParams = {},
): Promise<DownloadedFile> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      query.set(key, String(value));
    }
  });
  const queryString = query.toString();
  return downloadFile(
    `admin/payments/export${queryString ? `?${queryString}` : ''}`,
    'pagos.csv',
  );
}

export type CreatePaymentDto = components['schemas']['CreatePaymentDto'];
export type CheckoutSession =
  components['schemas']['CheckoutSessionResponseDTO'];
export type PaymentStatusResponse =
  components['schemas']['PaymentStatusResponseDTO'];

// POST /payments — el cliente paga un servicio COMPLETED (409 si no lo está, un solo pago activo por
// (usuario, servicio)). El pago nace PENDING: la confirmación llega por la pasarela.
export function createPayment(
  dto: CreatePaymentDto,
  captchaToken?: string,
): Promise<Payment> {
  return apiFetch<Payment>('payments', {
    method: 'POST',
    headers: captchaHeaders(captchaToken),
    body: JSON.stringify(dto),
  });
}

// PUT /payments/:id — solo el pagador y solo mientras está PENDING (p. ej. para aplicar un cupón).
export function updatePayment(
  id: string,
  dto: components['schemas']['UpdatePaymentDto'],
): Promise<Payment> {
  return apiFetch<Payment>(`payments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
}

// POST /payments/:id/checkout-session — crea una sesión NUEVA en cada llamada (el token de
// integridad no se cachea ni se reutiliza). 409 PAYMENT_NOT_PENDING / 503 PAYMENT_GATEWAY_NOT_CONFIGURED.
// La primera sesión de un pago recién creado va cubierta por el captcha del alta: sin token.
export function createCheckoutSession(
  id: string,
  captchaToken?: string,
): Promise<CheckoutSession> {
  return apiFetch<CheckoutSession>(`payments/${id}/checkout-session`, {
    method: 'POST',
    headers: captchaHeaders(captchaToken),
  });
}

// GET /payments/:id/status — la fuente de verdad del estado; verifica contra la pasarela si sigue PENDING.
export function getPaymentStatus(id: string): Promise<PaymentStatusResponse> {
  return apiFetch<PaymentStatusResponse>(`payments/${id}/status`);
}
