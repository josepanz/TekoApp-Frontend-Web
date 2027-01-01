/**
 * Suite: los clientes de API de las pantallas de staff pegan a las rutas `/admin/*`.
 * Casos: CP-WEB-ADMIN-013 (ver test/qa/casos/CP-ADMIN.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: `fetch` reemplazado; sin backend.
 * Trazabilidad: openspec/decisions.md (rutas de staff bajo /admin).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDashboardStats } from './analytics/api';
import * as categories from './categories/api';
import * as payments from './payments/api';
import * as professionals from './professionals/api';
import * as promotions from './promotions/api';
import { getRatings } from './ratings/api';
import * as roles from './roles-permission/api';
import * as users from './users/api';

type Case = [string, () => Promise<unknown>, string];

const CASES: Case[] = [
  ['GET', () => getDashboardStats(), 'admin/analytics/dashboard'],
  [
    'GET',
    () => categories.getCategoriesPage(),
    'admin/categories/all?page=1&pageSize=10',
  ],
  ['POST', () => categories.createCategory({} as never), 'admin/categories'],
  [
    'PATCH',
    () => categories.updateCategory(1, {} as never),
    'admin/categories/1',
  ],
  ['DELETE', () => categories.deleteCategory(1), 'admin/categories/1'],
  [
    'PATCH',
    () => categories.toggleCategoryVisibility(1),
    'admin/categories/1/toggle-visibility',
  ],
  ['GET', () => payments.getPayments(), 'admin/payments'],
  [
    'POST',
    () => payments.refundPayment('p', {} as never),
    'admin/payments/p/refund',
  ],
  [
    'GET',
    () =>
      professionals.getProfessionalStatusHistory(3, { page: 1, pageSize: 10 }),
    'admin/professionals/3/status-history?page=1&pageSize=10',
  ],
  [
    'POST',
    () => professionals.verifyProfessional(3, {} as never),
    'admin/professionals/3/verify',
  ],
  [
    'POST',
    () => professionals.suspendProfessional(3, {} as never),
    'admin/professionals/3/suspend',
  ],
  [
    'POST',
    () => professionals.reactivateProfessional(3, {} as never),
    'admin/professionals/3/reactivate',
  ],
  ['POST', () => promotions.createPromotion({} as never), 'admin/promotions'],
  ['PUT', () => promotions.updatePromotion('x', {}), 'admin/promotions/x'],
  ['DELETE', () => promotions.deletePromotion('x'), 'admin/promotions/x'],
  ['GET', () => getRatings(), 'admin/ratings'],
  ['GET', () => roles.getRoles(), 'admin/roles'],
  ['POST', () => roles.createRole({} as never), 'admin/roles'],
  ['PUT', () => roles.updateRole(2, {} as never), 'admin/roles/2'],
  ['GET', () => roles.getRoleById(2), 'admin/roles/2'],
  [
    'GET',
    () => users.getUsers({ page: 1, pageSize: 10 }),
    'admin/users?page=1&pageSize=10',
  ],
  ['GET', () => users.getUserByReference('r'), 'admin/users/reference/r'],
  [
    'PUT',
    () => users.updateUserByReference('r', {} as never),
    'admin/users/reference/r',
  ],
];

describe('rutas de staff', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(CASES)(
    'CP-WEB-ADMIN-013: %s (caso %#) usa la ruta /admin',
    async (method, call, path) => {
      // Arrange
      const fetchMock = vi.fn().mockResolvedValue(Response.json({}));
      vi.stubGlobal('fetch', fetchMock);

      // Act
      await call();

      // Assert
      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit?];
      expect(url).toBe(`/api/backend/${path}`);
      expect(init?.method ?? 'GET').toBe(method);
    },
  );
});
