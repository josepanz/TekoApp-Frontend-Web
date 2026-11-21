/**
 * Suite: Cola de disputas del staff: tomar y resolver (W3b-7).
 * Casos: CP-WEB-PAY-341..345 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET /admin/disputes, PATCH claim/resolve y GET /payments/:id.
 * Trazabilidad: plan maestro §8a pantalla 7; el reembolso no puede superar lo cobrado.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { DisputesQueueTable } from './disputes-queue-table';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const dispute = (
  id: string,
  status: string,
  over: Record<string, unknown> = {},
) => ({
  referenceId: id,
  paymentReferenceId: `${id}-payment-uuid`,
  reason: 'OVERCHARGE',
  description: 'Me cobraron de más',
  evidenceKeys: [],
  status,
  openedBy: { referenceId: 'u-1', firstName: 'Cliente', lastName: 'A' },
  createdAt: '2026-11-20T15:00:00.000Z',
  ...over,
});

function renderQueue() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <DisputesQueueTable />
    </QueryClientProvider>,
  );
}

const queue = (rows: unknown[]) =>
  http.get('/api/backend/admin/disputes', () =>
    HttpResponse.json({
      data: rows,
      pagination: { total: rows.length, page: 1, pageSize: 10, totalPages: 1 },
    }),
  );

describe('DisputesQueueTable', () => {
  it('lista la cola con motivo, quién la abrió y estado; solo OPEN se puede tomar', async () => {
    server.use(
      queue([
        dispute('d1', 'OPEN'),
        dispute('d2', 'UNDER_REVIEW'),
        dispute('d3', 'RESOLVED'),
      ]),
    );
    renderQueue();

    await screen.findAllByText('Cobro de más');
    expect(screen.getAllByText('Cobro de más').length).toBe(3);
    expect(screen.getAllByText('Cliente A').length).toBe(3);
    expect(
      screen.getAllByRole('button', { name: /Tomar la disputa/ }),
    ).toHaveLength(1);
    expect(
      screen.getAllByRole('button', { name: /Resolver la disputa/ }),
    ).toHaveLength(1);
  });

  it('tomar una disputa abierta hace PATCH claim', async () => {
    const user = userEvent.setup();
    let claimed = '';
    server.use(
      queue([dispute('d1', 'OPEN')]),
      http.patch('/api/backend/admin/disputes/:id/claim', ({ params }) => {
        claimed = String(params.id);
        return HttpResponse.json(dispute('d1', 'UNDER_REVIEW'));
      }),
    );
    renderQueue();

    await user.click(
      await screen.findByRole('button', { name: /Tomar la disputa/ }),
    );
    await waitFor(() => expect(claimed).toBe('d1'));
  });

  it('resolver con reembolso valida el monto contra lo cobrado y envía la resolución', async () => {
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      queue([dispute('d2', 'UNDER_REVIEW')]),
      http.get('/api/backend/payments/d2-payment-uuid', () =>
        HttpResponse.json({
          referenceId: 'd2-payment-uuid',
          totalAmount: 105000,
        }),
      ),
      http.patch(
        '/api/backend/admin/disputes/d2/resolve',
        async ({ request }) => {
          body = await request.json();
          return HttpResponse.json(dispute('d2', 'RESOLVED'));
        },
      ),
    );
    renderQueue();

    await user.click(
      await screen.findByRole('button', { name: /Resolver la disputa/ }),
    );
    const dialog = await screen.findByRole('dialog');
    expect(
      await within(dialog).findByText(
        /no puede superar lo cobrado \(Gs\.?\s?105\.000\)/,
      ),
    ).toBeInTheDocument();

    await user.type(
      within(dialog).getByLabelText('Monto a reembolsar'),
      '999999',
    );
    await user.type(
      within(dialog).getByLabelText('Notas para el cliente'),
      'Reembolso parcial',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Resolver' }));
    expect(
      await within(dialog).findByText(
        /Ingresá un monto mayor a cero y que no supere/,
      ),
    ).toBeInTheDocument();
    expect(body).toBeUndefined();

    await user.clear(within(dialog).getByLabelText('Monto a reembolsar'));
    await user.type(
      within(dialog).getByLabelText('Monto a reembolsar'),
      '20000',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Resolver' }));
    await waitFor(() =>
      expect(body).toEqual({
        resolution: 'PARTIAL_REFUND',
        resolutionNotes: 'Reembolso parcial',
        refundAmount: 20000,
      }),
    );
  });

  it('muestra el estado vacío y el de error', async () => {
    server.use(queue([]));
    const { unmount } = renderQueue();
    expect(
      await screen.findByText('No hay disputas en la cola'),
    ).toBeInTheDocument();
    unmount();

    server.use(
      http.get('/api/backend/admin/disputes', () =>
        HttpResponse.json({ message: 'x' }, { status: 500 }),
      ),
    );
    renderQueue();
    expect(
      await screen.findByText(
        'No se pudo cargar la cola de disputas.',
        undefined,
        {
          timeout: 4000,
        },
      ),
    ).toBeInTheDocument();
  });
});
