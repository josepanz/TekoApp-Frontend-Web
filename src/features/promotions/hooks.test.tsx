/**
 * Suite: mensajes de error de las mutaciones de promociones (DEF-WEB-015).
 * Casos: CP-WEB-PAY-201..204 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P2
 * Precondiciones: api y sonner mockeados; QueryClientProvider de prueba.
 * Trazabilidad: DEF-WEB-015 (el toast de error ignoraba el motivo del backend, p. ej. "El código
 *   de promoción ya existe").
 */
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/core/api-client/errors';

const { toastError, toastSuccess, api } = vi.hoisted(() => ({
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
  api: {
    createPromotion: vi.fn(),
    updatePromotion: vi.fn(),
    deletePromotion: vi.fn(),
    getPromotions: vi.fn(),
    getPromotionById: vi.fn(),
  },
}));

vi.mock('sonner', () => ({
  toast: { error: toastError, success: toastSuccess },
}));
vi.mock('./api', () => api);

import {
  useCreatePromotionMutation,
  useDeletePromotionMutation,
  useUpdatePromotionMutation,
} from './hooks';

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('mutaciones de promociones: mensaje de error', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CP-WEB-PAY-201 crear: muestra el motivo del backend cuando es un ApiError', async () => {
    api.createPromotion.mockRejectedValue(
      new ApiError(400, 'El código de promoción ya existe'),
    );
    const { result } = renderHook(() => useCreatePromotionMutation(), {
      wrapper,
    });
    result.current.mutate({} as never);
    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        'El código de promoción ya existe',
      ),
    );
  });

  it('CP-WEB-PAY-202 crear: cae al texto genérico si el error no es un ApiError', async () => {
    api.createPromotion.mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useCreatePromotionMutation(), {
      wrapper,
    });
    result.current.mutate({} as never);
    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        'No se pudo crear la promoción. Intentá de nuevo.',
      ),
    );
  });

  it('CP-WEB-PAY-203 actualizar: muestra el motivo del backend', async () => {
    api.updatePromotion.mockRejectedValue(
      new ApiError(403, 'No tenés permiso para editar promociones'),
    );
    const { result } = renderHook(() => useUpdatePromotionMutation(), {
      wrapper,
    });
    result.current.mutate({ id: 'p1', dto: {} as never });
    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        'No tenés permiso para editar promociones',
      ),
    );
  });

  it('CP-WEB-PAY-204 desactivar: muestra el motivo del backend', async () => {
    api.deletePromotion.mockRejectedValue(
      new ApiError(404, 'Promoción no encontrada'),
    );
    const { result } = renderHook(() => useDeletePromotionMutation(), {
      wrapper,
    });
    result.current.mutate('p1');
    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith('Promoción no encontrada'),
    );
  });
});
