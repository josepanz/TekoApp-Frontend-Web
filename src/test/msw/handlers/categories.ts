import { http, HttpResponse } from 'msw';
import type { Category, CategoryStats } from '@/features/categories/api';

export function buildCategory(overrides: Partial<Category> = {}): Category {
  return {
    referenceId: 'cat-ref-001',
    name: 'Plomería',
    slug: 'plomeria',
    description: 'Servicios de reparación e instalaciones sanitarias',
    icon: 'wrench-outline',
    color: '#2ecc71',
    sortOrder: 0,
    status: 'ACTIVE',
    isVisible: true,
    requiresVerification: false,
    maxBudgetOptionsPerRequest: 3,
    metadata: null,
    parentCategoryReferenceId: null,
    createdAt: '2026-05-01T10:00:00Z',
    lastChangedAt: null,
    ...overrides,
  };
}

export const fakeCategories: Category[] = [
  buildCategory(),
  buildCategory({
    referenceId: 'cat-ref-002',
    name: 'Electricidad',
    slug: 'electricidad',
    description: 'Instalaciones y reparaciones eléctricas',
    icon: 'flash-outline',
    color: '#f1c40f',
    sortOrder: 1,
    requiresVerification: true,
  }),
  buildCategory({
    referenceId: 'cat-ref-003',
    name: 'Jardinería',
    slug: 'jardineria',
    description: 'Mantenimiento de jardines y espacios verdes',
    icon: 'leaf-outline',
    color: '#27ae60',
    sortOrder: 2,
    status: 'INACTIVE',
    isVisible: false,
  }),
];

export function buildCategoryStats(
  overrides: Partial<CategoryStats> = {},
): CategoryStats {
  return {
    professionalCount: 12,
    serviceCount: 34,
    averageRating: 4.5,
    totalServices: 34,
    ...overrides,
  };
}

export const categoriesHandlers = [
  // Contrato paginado de `GET /categories/all` (DEF-BE-012): `{data, pagination}` ya desenvuelto
  // del primer `data` del envelope, igual que el handler de `/countries`.
  http.get('/api/backend/admin/categories/all', ({ request }) => {
    const params = new URL(request.url).searchParams;
    const page = Number(params.get('page') ?? 1);
    const pageSize = Number(params.get('pageSize') ?? 10);
    const start = (page - 1) * pageSize;
    return HttpResponse.json({
      data: fakeCategories.slice(start, start + pageSize),
      pagination: {
        total: fakeCategories.length,
        page,
        pageSize,
        totalPages: Math.ceil(fakeCategories.length / pageSize),
      },
    });
  }),

  http.get('/api/backend/categories/:referenceId/stats', ({ params }) => {
    const existing = fakeCategories.find(
      (category) => category.referenceId === params.referenceId,
    );
    if (!existing) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(buildCategoryStats());
  }),

  http.get('/api/backend/categories/:referenceId', ({ params }) => {
    const existing = fakeCategories.find(
      (category) => category.referenceId === params.referenceId,
    );
    if (!existing) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(existing);
  }),

  http.post('/api/backend/admin/categories', async ({ request }) => {
    const body = (await request.json()) as Partial<Category>;
    return HttpResponse.json(
      buildCategory({
        referenceId: 'cat-ref-099',
        sortOrder: 0,
        status: 'ACTIVE',
        isVisible: true,
        requiresVerification: false,
        ...body,
      }),
      { status: 201 },
    );
  }),

  http.patch(
    '/api/backend/admin/categories/:referenceId',
    async ({ params, request }) => {
      const body = (await request.json()) as Partial<Category>;
      const existing =
        fakeCategories.find(
          (category) => category.referenceId === params.referenceId,
        ) ?? buildCategory();
      return HttpResponse.json({ ...existing, ...body });
    },
  ),

  http.delete('/api/backend/admin/categories/:referenceId', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.patch(
    '/api/backend/admin/categories/:referenceId/toggle-visibility',
    ({ params }) => {
      const existing =
        fakeCategories.find(
          (category) => category.referenceId === params.referenceId,
        ) ?? buildCategory();
      return HttpResponse.json({
        ...existing,
        isVisible: !existing.isVisible,
      });
    },
  ),
];
