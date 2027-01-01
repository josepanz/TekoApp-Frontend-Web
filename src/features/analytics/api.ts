import { apiFetch } from '@/core/api-client/client';
import type { components } from '@/core/api-client/types.generated';

export type DashboardStats = components['schemas']['DashboardStatsResponseDTO'];

// GET /admin/analytics/dashboard — exige sesión y permiso `dashboard:read` o `admin:all` (desde W4; antes era
// público): 401 sin sesión y 403 sin permiso (el QueryProvider lo propaga al error boundary: pantalla de sin acceso).
export function getDashboardStats(): Promise<DashboardStats> {
  return apiFetch<DashboardStats>('admin/analytics/dashboard');
}
