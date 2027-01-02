/**
 * Suite: Presupuestos adicionales del lado del cliente (H-06).
 * Casos: CP-WEB-BUD-323..324 (ver test/qa/casos/CP-BUD.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET/POST de services/:id/additional-budgets.
 * Trazabilidad: matriz S2 H-06; el monto solo cambia con lo que el cliente acepta.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { AdditionalBudgetsClientSection } from './additional-budgets-client-section';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const BASE = '/api/backend/services/svc-1/additional-budgets';

const line = (
  referenceId: string,
  description: string,
  subtotal: number,
  selectionType: string,
  alternativeGroup: string | null = null,
) => ({
  referenceId,
  itemType: 'LABOR',
  description,
  quantity: 1,
  unitPrice: subtotal,
  subtotal,
  selectionType,
  alternativeGroup,
  isSelected: true,
});

const pendingBudget = {
  referenceId: 'add-1',
  label: 'Trabajo encontrado',
  totalPrice: 120000,
  minTotalPrice: 120000,
  maxTotalPrice: 210000,
  isSelected: false,
  kind: 'ADDITIONAL',
  additionalStatus: 'PENDING',
  lineItems: [
    line('base', 'Cambio de caño', 100000, 'REQUIRED'),
    line('eco', 'Llave económica', 20000, 'ALTERNATIVE', 'llave'),
    line('prem', 'Llave premium', 80000, 'ALTERNATIVE', 'llave'),
    line('extra', 'Sellado extra', 30000, 'OPTIONAL'),
  ],
};

function renderSection(status = 'IN_PROGRESS') {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <AdditionalBudgetsClientSection
        serviceId="svc-1"
        status={status as 'IN_PROGRESS'}
      />
    </QueryClientProvider>,
  );
}

describe('AdditionalBudgetsClientSection', () => {
  // CP-WEB-BUD-323
  it('acepta parcialmente: manda solo las referencias elegidas, sin montos', async () => {
    // Arrange
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      http.get(BASE, () => HttpResponse.json({ data: [pendingBudget] })),
      http.post(`${BASE}/add-1/accept`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({
          ...pendingBudget,
          additionalStatus: 'ACCEPTED',
        });
      }),
    );
    renderSection();

    // Act
    const card = await screen.findByTestId('additional-add-1');
    expect(
      within(card).getByText('Pendiente de tu respuesta'),
    ).toBeInTheDocument();
    await user.click(
      within(card).getByRole('radio', { name: /Llave premium/ }),
    );
    await user.click(
      within(card).getByRole('button', { name: 'Aceptar lo elegido' }),
    );

    // Assert
    await waitFor(() =>
      expect(body).toEqual({ selectedItemReferenceIds: ['prem'] }),
    );
  });

  // CP-WEB-BUD-324
  it('muestra el estado con texto y el total aceptado; rechazado sin acciones; oculto con el servicio pendiente', async () => {
    // Arrange
    server.use(
      http.get(BASE, () =>
        HttpResponse.json({
          data: [
            {
              ...pendingBudget,
              referenceId: 'add-2',
              additionalStatus: 'ACCEPTED',
              totalPrice: 100000,
              lineItems: pendingBudget.lineItems.map((l) => ({
                ...l,
                isSelected: l.referenceId === 'base',
              })),
            },
            {
              ...pendingBudget,
              referenceId: 'add-3',
              additionalStatus: 'REJECTED',
            },
          ],
        }),
      ),
    );

    // Act
    const { unmount } = renderSection('COMPLETED');

    // Assert
    const accepted = await screen.findByTestId('additional-add-2');
    expect(within(accepted).getByText('Aceptado')).toBeInTheDocument();
    expect(
      within(accepted).getByText(/Total aceptado: Gs\.?\s?100\.000/),
    ).toBeInTheDocument();
    expect(within(accepted).getAllByText(/No incluido/).length).toBe(3);
    const rejected = screen.getByTestId('additional-add-3');
    expect(within(rejected).getByText('Rechazado')).toBeInTheDocument();
    expect(within(rejected).queryByRole('button')).not.toBeInTheDocument();
    unmount();
    renderSection('PENDING');
    expect(
      screen.queryByRole('heading', { name: 'Presupuestos adicionales' }),
    ).not.toBeInTheDocument();
  });
});
