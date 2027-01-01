import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type Promotion = components['schemas']['PromotionDetailResponseDTO'];
export type PromotionDetail =
  components['schemas']['PromotionDetailResponseDTO'];
export type CreatePromotionRequest =
  components['schemas']['CreatePromotionRequestDTO'];

// El Swagger no anota un `@ApiBody` para `PUT /promotions/{id}`
// (`PromotionsController_update` tiene `requestBody?: never` en types.generated.ts), pero el
// endpoint sí espera un body — no existe un `UpdatePromotionRequestDTO` separado en el OpenAPI
// generado, así que reutilizamos `CreatePromotionRequestDTO` como parcial en vez de inventar un
// tipo a mano.
export type UpdatePromotionRequest = Partial<CreatePromotionRequest>;

// GET /promotions no documenta query params (`parameters.query?: never`) y la respuesta es un
// array plano de `PromotionDetailResponseDTO` — a diferencia de /users, este listado no tiene
// wrapper de paginación `{data, pagination}` en el backend.
export function getPromotions(): Promise<Promotion[]> {
  return apiFetch<Promotion[]>('promotions');
}

// GET /promotions/{id} (PromotionsController_findOne) — sin guard en esta ruta puntual, a
// diferencia del resto del CRUD de promociones.
export function getPromotionById(id: string): Promise<PromotionDetail> {
  return apiFetch<PromotionDetail>(`promotions/${id}`);
}

export function createPromotion(
  dto: CreatePromotionRequest,
): Promise<Promotion> {
  return apiFetch<Promotion>('admin/promotions', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function updatePromotion(
  id: string,
  dto: UpdatePromotionRequest,
): Promise<Promotion> {
  return apiFetch<Promotion>(`admin/promotions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
}

// DELETE /promotions/{id} es un soft delete (desactiva la promoción, no la borra) — el backend
// documenta la respuesta 200 como la `PromotionDetailResponseDTO` ya desactivada.
export function deletePromotion(id: string): Promise<Promotion> {
  return apiFetch<Promotion>(`admin/promotions/${id}`, {
    method: 'DELETE',
  });
}

export type ValidatePromotionDto =
  components['schemas']['ValidatePromotionRequestDTO'];
export type ValidatePromotionResult =
  components['schemas']['PromotionValidateResponseDTO'];
export type ApplyPromotionDto =
  components['schemas']['ApplyPromotionRequestDTO'];
export type ApplyPromotionResult =
  components['schemas']['PromotionApplyResponseDTO'];

// POST /promotions/validate — no consume el cupón. `serviceId` (opcional) habilita las reglas por
// categoría/servicio y `isFirstTimeOnly`. Un cupón inválido responde 201 con `isValid: false` y el
// motivo en `message` (no es un error HTTP).
export function validatePromotion(
  dto: ValidatePromotionDto,
): Promise<ValidatePromotionResult> {
  return apiFetch<ValidatePromotionResult>('promotions/validate', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

// POST /promotions/apply — consume un uso del cupón y devuelve el monto final con descuento.
export function applyPromotion(
  dto: ApplyPromotionDto,
): Promise<ApplyPromotionResult> {
  return apiFetch<ApplyPromotionResult>('promotions/apply', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}
