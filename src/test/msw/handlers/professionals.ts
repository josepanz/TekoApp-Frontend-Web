import { http, HttpResponse } from 'msw';
import type {
  Professional,
  ProfessionalsListResponse,
  VerifyProfessionalRequest,
} from '@/features/professionals/api';

export function buildProfessional(
  overrides: Partial<Professional> = {},
): Professional {
  return {
    referenceId: 'p1a2b3c4-d5e6-7890-abcd-ef1234567890',
    description: 'Plomero con 10 años de experiencia',
    hourlyRate: 50000,
    fixedRate: 200000,
    skills: ['plomería', 'gasfitería'],
    certifications: ['Certificado SENAI'],
    yearsOfExperience: 10,
    status: 'APPROVED',
    isAvailable: true,
    isOnline: false,
    verificationStatus: 'VERIFIED',
    requiredDocumentsVerified: true,
    totalServices: 42,
    averageRating: 4.8,
    totalRatings: 35,
    isLocationApproximate: false,
    createdAt: '2026-06-17T14:00:00Z',
    user: {
      referenceId: 'u10a2b3c-d5e6-7890-abcd-ef1234567890',
      avatarUrl: null,
      email: 'juan.perez@example.com',
      firstName: 'Juan',
      lastName: 'Pérez',
      phoneNumber: '+595981234567',
    },
    category: {
      referenceId: 'cat-ref-002',
      name: 'Plomería',
      slug: 'plomeria',
      icon: 'wrench',
      color: '#FF5733',
    },
    ...overrides,
  };
}

export const fakeProfessionalsPage1: ProfessionalsListResponse = {
  data: [
    buildProfessional(),
    buildProfessional({
      referenceId: 'p2b3c4d5-e6f7-8901-bcde-f21345678901',
      description: 'Electricista certificado',
      status: 'PENDING',
      verificationStatus: 'UNVERIFIED',
      isAvailable: false,
      averageRating: 4.2,
      totalRatings: 12,
      totalServices: 8,
      user: {
        referenceId: 'u11a2b3c-d5e6-7890-abcd-ef1234567890',
        avatarUrl: null,
        email: 'maria.lopez@example.com',
        firstName: 'María',
        lastName: 'López',
        phoneNumber: '+595991234567',
      },
      category: {
        referenceId: 'cat-ref-003',
        name: 'Electricidad',
        slug: 'electricidad',
        icon: 'zap',
        color: '#3357FF',
      },
    }),
  ],
  pagination: { total: 20, page: 1, pageSize: 10, totalPages: 2 },
};

export const professionalsHandlers = [
  http.get('/api/backend/professionals', ({ request }) => {
    const page = Number(new URL(request.url).searchParams.get('page') ?? '1');
    return HttpResponse.json({
      data: fakeProfessionalsPage1.data,
      pagination: { ...fakeProfessionalsPage1.pagination, page },
    });
  }),

  // GET /admin/professionals/export (CSV, sin envelope {success,data} — ver `downloadFile`).
  http.get('/api/backend/admin/professionals/export', () => {
    return new HttpResponse(
      'referenceId,nombre\np1a2b3c4-d5e6-7890-abcd-ef1234567890,Juan Pérez',
      {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename="profesionales.csv"',
        },
      },
    );
  }),

  http.post(
    '/api/backend/admin/professionals/:referenceId/verify',
    async ({ request, params }) => {
      const body = (await request.json()) as VerifyProfessionalRequest;
      const professional = fakeProfessionalsPage1.data.find(
        (item) => item.referenceId === params.referenceId,
      );
      return HttpResponse.json(
        buildProfessional({
          ...professional,
          verificationStatus: body.isVerified ? 'VERIFIED' : 'REJECTED',
          status: body.isVerified ? 'APPROVED' : 'REJECTED',
        }),
      );
    },
  ),

  http.post(
    '/api/backend/admin/professionals/:referenceId/suspend',
    ({ params }) => {
      const professional = fakeProfessionalsPage1.data.find(
        (item) => item.referenceId === params.referenceId,
      );
      return HttpResponse.json(
        buildProfessional({ ...professional, status: 'SUSPENDED' }),
      );
    },
  ),

  http.post(
    '/api/backend/admin/professionals/:referenceId/reactivate',
    ({ params }) => {
      const professional = fakeProfessionalsPage1.data.find(
        (item) => item.referenceId === params.referenceId,
      );
      return HttpResponse.json(
        buildProfessional({
          ...professional,
          status: 'APPROVED',
          isAvailable: false,
          isOnline: false,
        }),
      );
    },
  ),

  http.get(
    '/api/backend/admin/professionals/:referenceId/status-history',
    ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get('page') ?? '1');
      return HttpResponse.json({
        data: [],
        pagination: { total: 0, page, pageSize: 10, totalPages: 0 },
      });
    },
  ),

  http.get(
    '/api/backend/professionals/reference/:referenceId',
    ({ params }) => {
      const professional = fakeProfessionalsPage1.data.find(
        (item) => item.referenceId === params.referenceId,
      );
      if (!professional) {
        return new HttpResponse(null, { status: 404 });
      }
      return HttpResponse.json(professional);
    },
  ),
];
