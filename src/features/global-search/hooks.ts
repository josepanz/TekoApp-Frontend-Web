import { useQuery } from '@tanstack/react-query';
import { canAccessAdminSection } from '@/core/auth/permissions';
import { getProfessionals } from '@/features/professionals/api';
import { getUsers } from '@/features/users/api';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { DataSearchGroup } from './api';

export const MIN_QUERY_LENGTH = 2;
export const DEBOUNCE_MS = 250;
const RESULTS_PER_ENTITY = 5;

/**
 * Un grupo por entidad, cada uno con su propio estado: si una búsqueda falla la otra se sigue
 * mostrando. Solo se consulta lo que el usuario puede abrir después. React Query aborta (vía
 * `signal`) la petición de un texto que ya quedó viejo.
 */
export function useDataSearch(
  query: string,
  permissions: readonly string[],
): DataSearchGroup[] {
  const typed = query.trim();
  const term = useDebouncedValue(typed, DEBOUNCE_MS);
  const searching = typed.length >= MIN_QUERY_LENGTH;
  const debouncing = typed !== term;
  const enabled = searching && !debouncing;
  const canUsers = canAccessAdminSection(permissions, 'users');
  const canProfessionals = canAccessAdminSection(permissions, 'professionals');

  const users = useQuery({
    queryKey: ['global-search', 'users', term],
    queryFn: ({ signal }) =>
      getUsers(
        { page: 1, pageSize: RESULTS_PER_ENTITY, name: term },
        { signal },
      ),
    enabled: enabled && canUsers,
    retry: false,
  });
  const professionals = useQuery({
    queryKey: ['global-search', 'professionals', term],
    queryFn: ({ signal }) =>
      getProfessionals(
        { page: 1, pageSize: RESULTS_PER_ENTITY, search: term },
        { signal },
      ),
    enabled: enabled && canProfessionals,
    retry: false,
  });

  if (!searching) return [];

  const statusOf = (result: { isPending: boolean; isError: boolean }) => {
    if (debouncing) return 'loading';
    if (result.isError) return 'error';
    return result.isPending ? 'loading' : 'ready';
  };

  const groups: DataSearchGroup[] = [];
  if (canUsers) {
    groups.push({
      type: 'users',
      status: statusOf(users),
      results: debouncing
        ? []
        : (users.data?.data ?? []).map((user) => ({
            id: user.referenceId,
            label: `${user.firstName} ${user.lastName}`,
            detail: user.email,
            href: `/admin/users/${user.referenceId}`,
          })),
    });
  }
  if (canProfessionals) {
    groups.push({
      type: 'professionals',
      status: statusOf(professionals),
      results: debouncing
        ? []
        : (professionals.data?.data ?? []).map((professional) => ({
            id: professional.referenceId,
            label: `${professional.user.firstName} ${professional.user.lastName}`,
            detail: professional.category.name,
            href: `/admin/professionals/${professional.referenceId}`,
          })),
    });
  }
  return groups;
}
