import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type DashboardStats = components['schemas']['DashboardStatsResponseDTO'];

// GET /analytics/dashboard — exige sesión y permiso `dashboard:read` o `admin:all` (desde W4; antes era
// público): 401 sin sesión, 403 sin permiso.
export function getDashboardStats(): Promise<DashboardStats> {
  return apiFetch<DashboardStats>('analytics/dashboard');
}
