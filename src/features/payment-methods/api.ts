import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type PaymentMethod =
  components['schemas']['PaymentMethodDetailResponseDTO'];
export type PaymentMethodType = PaymentMethod['type'];
export type CreatePaymentMethodDto =
  components['schemas']['CreatePaymentMethodRequestDTO'];
export type UpdatePaymentMethodDto =
  components['schemas']['UpdatePaymentMethodDto'];

// GET /payments/methods — métodos activos del usuario autenticado (array plano). Jamás se guarda
// el número completo ni el CVV: solo marca, últimos 4 y vencimiento (`details`).
export function getPaymentMethods(): Promise<PaymentMethod[]> {
  return apiFetch<PaymentMethod[]>('payments/methods');
}

export function createPaymentMethod(
  dto: CreatePaymentMethodDto,
): Promise<PaymentMethod> {
  return apiFetch<PaymentMethod>('payments/methods', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

// PUT /payments/methods/:id — `isDefault: true` deja un único predeterminado (el backend desmarca el resto).
export function updatePaymentMethod(
  id: string,
  dto: UpdatePaymentMethodDto,
): Promise<PaymentMethod> {
  return apiFetch<PaymentMethod>(`payments/methods/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
}

// DELETE /payments/methods/:id — 204; el único método no se puede borrar (400 con mensaje).
export function deletePaymentMethod(id: string): Promise<void> {
  return apiFetch<void>(`payments/methods/${id}`, { method: 'DELETE' });
}

export interface CardDetails {
  cardLast4?: string;
  cardBrand?: string;
  cardExpMonth?: number;
  cardExpYear?: number;
}

export function cardDetailsOf(method: PaymentMethod): CardDetails {
  return method.details as CardDetails;
}
