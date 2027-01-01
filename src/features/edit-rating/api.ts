import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type Rating = components['schemas']['RatingDetailResponseDTO'];
export type UpdateRatingRequest =
  components['schemas']['UpdateRatingRequestDTO'];

// Ventana en la que el autor puede editar su calificación (`EDIT_WINDOW_MS` del backend).
export const EDIT_WINDOW_MS = 24 * 60 * 60 * 1000;

// GET /ratings/service/{serviceRequestId} — las calificaciones del servicio visibles para quien
// consulta (participantes). El id es `Services.referenceId`.
export function getServiceRatings(serviceId: string): Promise<Rating[]> {
  return apiFetch<Rating[]>(`ratings/service/${serviceId}`);
}

// PATCH /ratings/{id} — solo el autor y dentro de la ventana; responde la calificación con
// `userName`/`professionalName` ya resueltos.
export function updateRating(
  id: string,
  dto: UpdateRatingRequest,
): Promise<Rating> {
  return apiFetch<Rating>(`ratings/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}
