import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type Category = components['schemas']['CategoryDetailResponseDTO'];
export type CategoryStats = components['schemas']['CategoryStatsResponseDTO'];
export type CreateCategoryDto = components['schemas']['CreateCategoryDto'];
export type UpdateCategoryDto = components['schemas']['UpdateCategoryDto'];

// GET /categories (CategoriesController_findAll) está documentado como "Retorna todas las
// categorías activas y visibles" — es decir, oculta categorías inactivas o no visibles, lo cual
// lo vuelve inútil para un panel admin (necesitamos poder ver y reactivar/mostrar justamente esas
// categorías). GET /categories/all (CategoriesController_findAllWithRelations) está documentado
// explícitamente como "para panel de administración" y devuelve el listado completo sin filtrar
// por estado/visibilidad — por eso es el que usamos acá pese a no ser la ruta obvia por nombre.
//
// Contrato (DEF-BE-012): pagina. Request `?page` (>=1) y `?pageSize` (1..100); respuesta
// `{data:{data:[...], pagination}}`, doble envuelto igual que `/countries` — `apiFetch` desenvuelve
// el primer `data` y queda `{data, pagination}`. El Swagger sigue declarando un array plano, por
// eso el tipo de respuesta se arma acá en vez de usar el generado.
export type CategoriesListResponse = {
  data: Category[];
  pagination: components['schemas']['PaginationResponseDTO'];
};

export interface GetCategoriesParams {
  page?: number;
  pageSize?: number;
}

export const CATEGORIES_MAX_PAGE_SIZE = 100;

export function getCategoriesPage({
  page = 1,
  pageSize = 10,
}: GetCategoriesParams = {}): Promise<CategoriesListResponse> {
  const query = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  return apiFetch<CategoriesListResponse>(
    `admin/categories/all?${query.toString()}`,
  );
}

// Para selectores (material-catalog, tipos de documento) que necesitan TODAS las categorías:
// recorre las páginas de `/categories/all` con el pageSize máximo.
export async function getCategories(): Promise<Category[]> {
  const first = await getCategoriesPage({
    page: 1,
    pageSize: CATEGORIES_MAX_PAGE_SIZE,
  });
  const rest = await Promise.all(
    Array.from(
      { length: Math.max(first.pagination.totalPages - 1, 0) },
      (_, i) =>
        getCategoriesPage({ page: i + 2, pageSize: CATEGORIES_MAX_PAGE_SIZE }),
    ),
  );
  return [first, ...rest].flatMap((response) => response.data);
}

// GET /categories/:referenceId (CategoriesController_findOne) — sin guard, devuelve el detalle
// completo de una categoría por su referenceId (UUID). La API ya no expone el `id` numérico.
export function getCategoryByReferenceId(
  referenceId: string,
): Promise<Category> {
  return apiFetch<Category>(`categories/${referenceId}`);
}

// GET /categories/:referenceId/stats (CategoriesController_getCategoryStats) — cantidad de profesionales/
// servicios vinculados a la categoría. Se usa para enriquecer la página de detalle con uso real
// en vez de un volcado plano de los campos del DTO.
export function getCategoryStats(referenceId: string): Promise<CategoryStats> {
  return apiFetch<CategoryStats>(`categories/${referenceId}/stats`);
}

export function createCategory(dto: CreateCategoryDto): Promise<Category> {
  return apiFetch<Category>('admin/categories', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
}

export function updateCategory(
  referenceId: string,
  dto: UpdateCategoryDto,
): Promise<Category> {
  return apiFetch<Category>(`admin/categories/${referenceId}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
}

export function deleteCategory(referenceId: string): Promise<void> {
  return apiFetch<void>(`admin/categories/${referenceId}`, {
    method: 'DELETE',
  });
}

// PATCH, no POST — el Swagger documenta esta ruta con verbo PATCH (CategoriesController_toggleVisibility)
// pese a que el nombre del endpoint sugiere una acción tipo POST. No requiere body.
export function toggleCategoryVisibility(
  referenceId: string,
): Promise<Category> {
  return apiFetch<Category>(
    `admin/categories/${referenceId}/toggle-visibility`,
    {
      method: 'PATCH',
    },
  );
}
