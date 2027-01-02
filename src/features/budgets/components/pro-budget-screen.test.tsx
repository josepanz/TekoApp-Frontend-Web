/**
 * Suite: Pantalla de oferta del profesional sobre una solicitud del marketplace (S2-API3).
 * Casos: CP-WEB-BUD-319..320 (ver test/qa/casos/CP-BUD.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET services/:id y professionals/me.
 * Trazabilidad: roadmap Fase S, S2 API3 (respuestas con campos explícitos).
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { professionalModeHandlers } from '@/test/msw/handlers/professional-mode';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen } from '@/test/render';
import { ProBudgetScreen } from './pro-budget-screen';

vi.mock('next/navigation', () => import('@/test/navigation'));

const baseService = {
  referenceId: 'svc-1',
  title: 'Arreglar canilla',
  description: 'Pierde agua',
  status: 'PENDING',
  professional: null,
  users: {
    id: 1,
    referenceId: 'cli-1',
    firstName: 'Juan',
    lastName: 'Pérez',
  },
};

function renderScreen() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ProBudgetScreen serviceId="svc-1" />
    </QueryClientProvider>,
  );
}

describe('ProBudgetScreen', () => {
  it('en el marketplace muestra la dirección reducida marcada como zona aproximada', async () => {
    server.use(
      ...professionalModeHandlers,
      http.get('/api/backend/services/svc-1', () =>
        HttpResponse.json({
          ...baseService,
          address: 'Villa Morra, Asunción',
          isLocationApproximate: true,
        }),
      ),
    );
    renderScreen();

    expect(
      await screen.findByText('Villa Morra, Asunción · zona aproximada'),
    ).toBeInTheDocument();
  });

  it('con la dirección completa (respuesta sin el indicador) la muestra tal cual', async () => {
    server.use(
      ...professionalModeHandlers,
      http.get('/api/backend/services/svc-1', () =>
        HttpResponse.json({
          ...baseService,
          address: 'Av. España 1234, Villa Morra, Asunción',
        }),
      ),
    );
    renderScreen();

    expect(
      await screen.findByText('Av. España 1234, Villa Morra, Asunción'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/zona aproximada/)).not.toBeInTheDocument();
  });
});
