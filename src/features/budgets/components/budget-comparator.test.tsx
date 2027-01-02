/**
 * Suite: Comparador de opciones de presupuesto del cliente (W3b-2).
 * Casos: CP-WEB-BUD-311..315 y 321 (ver test/qa/casos/CP-BUD.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET budget-options y PATCH select.
 * Trazabilidad: plan maestro §8a pantalla 2; select de una oferta no PENDING responde 409.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { toast } from 'sonner';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { BudgetComparator } from './budget-comparator';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const BASE = '/api/backend/services/svc-1/requests/req-1/budget-options';

const line = (id: string, description: string, subtotal: number) => ({
  referenceId: id,
  itemType: 'MATERIAL',
  description,
  quantity: 1,
  unitPrice: subtotal,
  subtotal,
});

const options = [
  {
    referenceId: 'opt-b',
    label: 'Básico',
    totalPrice: 160000,
    estimatedHours: 2,
    isSelected: false,
    lineItems: [line('l1', 'Caño PVC', 160000)],
  },
  {
    referenceId: 'opt-p',
    label: 'Premium',
    totalPrice: 270000,
    isSelected: false,
    lineItems: [line('l2', 'Caño termofusión', 270000)],
  },
];

function renderComparator(canSelect = true) {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <BudgetComparator
        serviceId="svc-1"
        requestId="req-1"
        canSelect={canSelect}
        renderSelectedAction={(o) => <p>Contrato de {o.label}</p>}
      />
    </QueryClientProvider>,
  );
}

const list = (data: unknown[]) =>
  http.get(BASE, () => HttpResponse.json({ data }));

describe('BudgetComparator', () => {
  it('muestra las opciones lado a lado con total PYG y marca la de menor precio', async () => {
    server.use(list(options));
    renderComparator();

    const basico = await screen.findByTestId('compare-option-Básico');
    const premium = screen.getByTestId('compare-option-Premium');
    expect(basico).toHaveTextContent(/Gs\.?\s?160\.000/);
    expect(premium).toHaveTextContent(/Gs\.?\s?270\.000/);
    expect(within(basico).getByText('Menor precio')).toBeInTheDocument();
    expect(within(premium).queryByText('Menor precio')).not.toBeInTheDocument();
    expect(within(basico).getByText('2 h estimadas')).toBeInTheDocument();
  });

  it('elige una opción tras confirmar y refresca el estado', async () => {
    const user = userEvent.setup();
    let selected = false;
    let selectedId = '';
    server.use(
      http.get(BASE, () =>
        HttpResponse.json({
          data: options.map((o) => ({
            ...o,
            isSelected: selected && o.referenceId === selectedId,
          })),
        }),
      ),
      http.patch(`${BASE}/:optionId/select`, ({ params }) => {
        selected = true;
        selectedId = String(params.optionId);
        return HttpResponse.json({ ...options[1], isSelected: true });
      }),
    );
    renderComparator();

    await user.click(
      await screen.findByRole('button', { name: 'Elegir Premium' }),
    );
    expect(await screen.findByText('¿Elegir la opción Premium?')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Sí, elegir' }));

    expect(await screen.findByText('Contrato de Premium')).toBeInTheDocument();
    expect(selectedId).toBe('opt-p');
    expect(
      within(screen.getByTestId('compare-option-Premium')).getByText('Elegida'),
    ).toBeInTheDocument();
    // Con una opción elegida ya no se ofrece elegir otra.
    expect(
      screen.queryByRole('button', { name: /Elegir/ }),
    ).not.toBeInTheDocument();
  });

  it('muestra el mensaje del backend ante un 409 y no marca ninguna opción', async () => {
    const user = userEvent.setup();
    server.use(
      list(options),
      http.patch(`${BASE}/:optionId/select`, () =>
        HttpResponse.json(
          {
            success: false,
            error: {
              code: 409,
              message: 'La oferta ya no está pendiente',
              error: 'Conflict',
              timestamp: '',
              path: '',
            },
          },
          { status: 409 },
        ),
      ),
    );
    renderComparator();

    await user.click(
      await screen.findByRole('button', { name: 'Elegir Básico' }),
    );
    await user.click(await screen.findByRole('button', { name: 'Sí, elegir' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'La oferta ya no está pendiente',
      ),
    );
    await waitFor(() =>
      expect(screen.queryByText('Elegida')).not.toBeInTheDocument(),
    );
  });

  it('no ofrece elegir cuando la oferta ya no está pendiente', async () => {
    server.use(list(options));
    renderComparator(false);

    await screen.findByTestId('compare-option-Básico');
    expect(
      screen.queryByRole('button', { name: /Elegir/ }),
    ).not.toBeInTheDocument();
  });

  it('muestra el estado vacío y el de error con reintento', async () => {
    server.use(list([]));
    const { unmount } = renderComparator();
    expect(
      await screen.findByText(
        'Esta oferta todavía no tiene opciones de presupuesto',
      ),
    ).toBeInTheDocument();
    unmount();

    server.use(
      http.get(BASE, () =>
        HttpResponse.json({ message: 'x' }, { status: 500 }),
      ),
    );
    renderComparator();
    expect(
      await screen.findByText(
        'No se pudieron cargar las opciones de presupuesto.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reintentar' }),
    ).toBeInTheDocument();
  });

  // CP-WEB-BUD-321 (H-06)
  it('con ítems a elección pide elegir alternativa y opcionales, manda solo referencias y muestra el total del servidor', async () => {
    // Arrange
    const user = userEvent.setup();
    const variant = (
      id: string,
      description: string,
      subtotal: number,
      selectionType: string,
      alternativeGroup: string | null = null,
      isSelected = true,
    ) => ({
      ...line(id, description, subtotal),
      selectionType,
      alternativeGroup,
      isSelected,
    });
    const withVariants = {
      referenceId: 'opt-v',
      label: 'Con variantes',
      totalPrice: 120000,
      minTotalPrice: 120000,
      maxTotalPrice: 210000,
      isSelected: false,
      lineItems: [
        variant('base', 'Mano de obra base', 100000, 'REQUIRED'),
        variant('eco', 'Repuesto económico', 20000, 'ALTERNATIVE', 'repuesto'),
        variant('orig', 'Repuesto original', 50000, 'ALTERNATIVE', 'repuesto'),
        variant('extra', 'Limpieza', 30000, 'OPTIONAL'),
      ],
    };
    let body: unknown;
    let selectedState = false;
    server.use(
      http.get(BASE, () =>
        HttpResponse.json({
          data: [
            selectedState
              ? {
                  ...withVariants,
                  isSelected: true,
                  totalPrice: 180000,
                  lineItems: withVariants.lineItems.map((l) => ({
                    ...l,
                    isSelected: l.referenceId !== 'eco',
                  })),
                }
              : withVariants,
          ],
        }),
      ),
      http.patch(`${BASE}/opt-v/select`, async ({ request }) => {
        body = await request.json();
        selectedState = true;
        return HttpResponse.json(withVariants);
      }),
    );
    renderComparator();

    // Act
    expect(
      await screen.findByText(/Entre Gs\.?\s?120\.000 y Gs\.?\s?210\.000/),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Elegir Con variantes' }),
    );
    const dialog = await screen.findByRole('alertdialog');
    const group = within(dialog).getByRole('group', {
      name: 'Elegí una opción: repuesto',
    });
    expect(
      within(group).getByRole('radio', { name: /Repuesto económico/ }),
    ).toBeChecked();
    await user.click(
      within(group).getByRole('radio', { name: /Repuesto original/ }),
    );
    await user.click(
      within(dialog).getByRole('checkbox', { name: /Limpieza/ }),
    );
    expect(
      within(dialog).getByText(/Total estimado: Gs\.?\s?180\.000/),
    ).toBeInTheDocument();
    await user.click(
      within(dialog).getByRole('button', { name: 'Sí, elegir' }),
    );

    // Assert
    await waitFor(() =>
      expect(body).toEqual({ selectedItemReferenceIds: ['extra', 'orig'] }),
    );
    const card = await screen.findByTestId('compare-option-Con variantes');
    await waitFor(() => expect(card).toHaveTextContent(/Gs\.?\s?180\.000/));
    expect(within(card).getByText(/No incluido/)).toBeInTheDocument();
  });
});
