import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoriesPage,
  getCategoryByReferenceId,
  getCategoryStats,
  toggleCategoryVisibility,
  updateCategory,
  type CreateCategoryDto,
  type GetCategoriesParams,
  type UpdateCategoryDto,
} from './api';

export const CATEGORIES_QUERY_KEY = ['categories'];

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

// Todas las categorías (selectores). La tabla admin usa `useCategoriesPageQuery`.
// `enabled` permite diferir la carga hasta que el selector se muestre (p. ej. un diálogo cerrado).
export function useCategoriesQuery({
  enabled = true,
}: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: [...CATEGORIES_QUERY_KEY, 'all'],
    queryFn: getCategories,
    enabled,
  });
}

export function useCategoriesPageQuery(params: GetCategoriesParams) {
  return useQuery({
    queryKey: [...CATEGORIES_QUERY_KEY, 'page', params],
    queryFn: () => getCategoriesPage(params),
    placeholderData: keepPreviousData,
  });
}

export function useCategoryDetailQuery(referenceId: string) {
  return useQuery({
    queryKey: ['categories', 'detail', referenceId],
    queryFn: () => getCategoryByReferenceId(referenceId),
  });
}

// Enriquecimiento opcional de la página de detalle — se consulta aparte de
// `useCategoryDetailQuery` para no bloquear el render principal si las stats tardan o fallan.
export function useCategoryStatsQuery(referenceId: string) {
  return useQuery({
    queryKey: ['categories', 'detail', referenceId, 'stats'],
    queryFn: () => getCategoryStats(referenceId),
  });
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateCategoryDto) => createCategory(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      toast.success('Categoría creada correctamente.');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'No se pudo crear la categoría.'));
    },
  });
}

export interface UpdateCategoryVariables {
  referenceId: string;
  dto: UpdateCategoryDto;
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ referenceId, dto }: UpdateCategoryVariables) =>
      updateCategory(referenceId, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      toast.success('Categoría actualizada correctamente.');
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, 'No se pudo actualizar la categoría.'),
      );
    },
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (referenceId: string) => deleteCategory(referenceId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      toast.success('Categoría eliminada correctamente.');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, 'No se pudo eliminar la categoría.'));
    },
  });
}

export function useToggleCategoryVisibilityMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (referenceId: string) => toggleCategoryVisibility(referenceId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      toast.success('Visibilidad de la categoría actualizada.');
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(error, 'No se pudo actualizar la visibilidad.'),
      );
    },
  });
}
