/**
 * Suite: Presupuesto adicional del profesional asignado (H-06).
 * Casos: CP-WEB-BUD-325 (ver test/qa/casos/CP-BUD.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET services/:id y GET/POST additional-budgets.
 * Trazabilidad: matriz S2 H-06; el precio pactado no se edita después de aceptar.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor } from '@/test/render';
import { ProAdditionalBudgetScreen } from './pro-additional-budget-screen';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('next/navigation', () => import('@/test/navigation'));

const service = (status: string) => ({
  referenceId: 'svc-1',
  title: 'Arreglar canilla',
  description: 'Pierde agua',
  status,
  professional: null,
  users: { id: 1, referenceId: 'cli-1', firstName: 'Juan', lastName: 'Pérez' },
});

function renderScreen() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ProAdditionalBudgetScreen serviceId="svc-1" />
    </QueryClientProvider>,
  );
}

describe('ProAdditionalBudgetScreen', () => {
  // CP-WEB-BUD-325
  it('envía el adicional con el tipo de cada renglón y avisa que el precio pactado no cambia', async () => {
    // Arrange
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      http.get('/api/backend/services/svc-1', () =>
        HttpResponse.json(service('IN_PROGRESS')),
      ),
      http.get('/api/backend/services/svc-1/additional-budgets', () =>
        HttpResponse.json({ data: [] }),
      ),
      http.post(
        '/api/backend/services/svc-1/additional-budgets',
        async ({ request }) => {
          body = await request.json();
          return HttpResponse.json({ referenceId: 'add-1', lineItems: [] });
        },
      ),
    );
    renderScreen();

    // Act
    expect(
      await screen.findByText(/El precio pactado quedó fijo al aceptar/),
    ).toBeInTheDocument();
    await user.type(
      screen.getByLabelText('Nombre de la opción'),
      'Trabajo encontrado',
    );
    await user.type(screen.getByLabelText('Detalle'), 'Cambio de caño');
    const price = screen.getByLabelText('Precio unitario');
    await user.clear(price);
    await user.type(price, '30000');
    await user.click(screen.getByRole('button', { name: 'Enviar al cliente' }));

    // Assert
    await waitFor(() =>
      expect(body).toEqual({
        label: 'Trabajo encontrado',
        lineItems: [
          {
            itemType: 'MATERIAL',
            description: 'Cambio de caño',
            quantity: 1,
            unitPrice: 30000,
            selectionType: 'REQUIRED',
          },
        ],
      }),
    );
  });

  it('no ofrece el formulario si el servicio ya terminó', async () => {
    // Arrange
    server.use(
      http.get('/api/backend/services/svc-1', () =>
        HttpResponse.json(service('COMPLETED')),
      ),
      http.get('/api/backend/services/svc-1/additional-budgets', () =>
        HttpResponse.json({ data: [] }),
      ),
    );

    // Act
    renderScreen();

    // Assert
    expect(
      await screen.findByText(
        'Solo se envían presupuestos adicionales con el servicio aceptado o en curso.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Enviar al cliente' }),
    ).not.toBeInTheDocument();
  });
});
