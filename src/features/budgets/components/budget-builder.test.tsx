/**
 * Suite: Builder de presupuesto multi-opción del profesional (W3b-1).
 * Casos: CP-WEB-BUD-301..305 (ver test/qa/casos/CP-BUD.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET/PUT de budget-options y GET /material-catalog.
 * Trazabilidad: plan maestro §8a pantalla 1; DTO ReplaceBudgetOptionsRequestDTO del backend.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { BudgetBuilder } from './budget-builder';

const BASE = '/api/backend/services/svc-1/requests/req-1/budget-options';

const savedOption = {
  referenceId: 'opt-1',
  label: 'Básico',
  description: 'Económico',
  totalPrice: 160000,
  estimatedHours: 2,
  isSelected: false,
  lineItems: [
    {
      referenceId: 'li-1',
      itemType: 'MATERIAL',
      description: 'Caño PVC',
      quantity: 4,
      unitPrice: 15000,
      subtotal: 60000,
    },
    {
      referenceId: 'li-2',
      itemType: 'LABOR',
      description: 'Mano de obra',
      quantity: 1,
      unitPrice: 100000,
      subtotal: 100000,
    },
  ],
};

function renderBuilder() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <BudgetBuilder
        serviceId="svc-1"
        requestId="req-1"
        categoryReferenceId="cat-ref-001"
      />
    </QueryClientProvider>,
  );
}

function listHandler(options: unknown[]) {
  return http.get(BASE, () => HttpResponse.json({ data: options }));
}

describe('BudgetBuilder', () => {
  it('precarga las opciones guardadas y muestra el total en PYG', async () => {
    server.use(listHandler([savedOption]));
    renderBuilder();

    expect(await screen.findByDisplayValue('Básico')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Caño PVC')).toBeInTheDocument();
    // 4 x 15.000 + 1 x 100.000 = 160.000 (vista previa, formato es-PY sin decimales)
    expect(screen.getByText(/Gs\.?\s?160\.000/)).toBeInTheDocument();
  });

  it('valida que la opción tenga nombre y que el renglón tenga detalle antes de enviar', async () => {
    const user = userEvent.setup();
    server.use(listHandler([]));
    renderBuilder();

    await user.click(
      await screen.findByRole('button', { name: 'Guardar presupuesto' }),
    );

    expect(
      (await screen.findAllByText('Este campo es obligatorio')).length,
    ).toBeGreaterThanOrEqual(2);
  });

  it('envía el set completo con el catálogo y recalcula el total al editar', async () => {
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      listHandler([]),
      http.put(BASE, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ data: [savedOption] });
      }),
      http.get('/api/backend/material-catalog', () =>
        HttpResponse.json({
          data: [
            {
              referenceId: 'cat-1',
              categoryReferenceId: 'cat-ref-001',
              name: 'Cemento 50kg',
              unit: 'bolsa',
              qualityTier: 'STANDARD',
              defaultPrice: 55000,
              isActive: true,
            },
          ],
        }),
      ),
    );
    renderBuilder();

    await user.type(await screen.findByLabelText('Nombre de la opción'), 'Pro');
    await user.type(screen.getByLabelText('Detalle'), 'Mano de obra');
    const price = screen.getByLabelText('Precio unitario');
    await user.clear(price);
    await user.type(price, '120000');
    expect(screen.getAllByText(/Gs\.?\s?120\.000/).length).toBeGreaterThan(0);

    await user.click(
      screen.getByRole('button', { name: 'Agregar del catálogo' }),
    );
    const dialog = await screen.findByRole('dialog');
    await user.click(
      await within(dialog).findByRole('button', {
        name: 'Agregar Cemento 50kg',
      }),
    );
    // 120.000 + 1 x 55.000 = 175.000
    expect(await screen.findByDisplayValue('Cemento 50kg')).toBeInTheDocument();
    expect(screen.getAllByText(/Gs\.?\s?175\.000/).length).toBeGreaterThan(0);

    await user.click(
      screen.getByRole('button', { name: 'Guardar presupuesto' }),
    );
    await waitFor(() => expect(body).toBeDefined());
    expect(body).toEqual({
      options: [
        {
          label: 'Pro',
          estimatedHours: undefined,
          lineItems: [
            {
              itemType: 'MATERIAL',
              description: 'Mano de obra',
              quantity: 1,
              unitPrice: 120000,
              selectionType: 'REQUIRED',
            },
            {
              itemType: 'MATERIAL',
              catalogItemReferenceId: 'cat-1',
              description: 'Cemento 50kg',
              quantity: 1,
              unitPrice: 55000,
              selectionType: 'REQUIRED',
            },
          ],
        },
      ],
    });
  });

  it('muestra el estado vacío del catálogo cuando no hay materiales', async () => {
    const user = userEvent.setup();
    server.use(
      listHandler([]),
      http.get('/api/backend/material-catalog', () =>
        HttpResponse.json({ data: [] }),
      ),
    );
    renderBuilder();

    await user.click(
      await screen.findByRole('button', { name: 'Agregar del catálogo' }),
    );
    expect(
      await screen.findByText(
        'El catálogo todavía no tiene materiales activos',
      ),
    ).toBeInTheDocument();
  });

  it('muestra error con reintento cuando falla la carga', async () => {
    server.use(
      http.get(BASE, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );
    renderBuilder();

    expect(
      await screen.findByText('No se pudo cargar el presupuesto.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reintentar' }),
    ).toBeInTheDocument();
  });
});
