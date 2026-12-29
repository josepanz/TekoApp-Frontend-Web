/**
 * Suite: detalle de una solicitud de reembolso y decisión del staff (aprobar o rechazar).
 * Casos: CP-WEB-PAY-504..506 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: msw con GET/POST /admin/refund-requests/:referenceId.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { buildAdminRefundRequest } from '@/test/msw/handlers/refund-requests';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { RefundRequestDetailView } from './refund-request-detail-view';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function renderView() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RefundRequestDetailView referenceId="rr-1" />
    </QueryClientProvider>,
  );
}

describe('RefundRequestDetailView', () => {
  it.each([
    ['Aprobar', 'approve'],
    ['Rechazar', 'reject'],
  ])(
    'CP-WEB-PAY-504: %s exige motivo y envía la decisión',
    async (label, action) => {
      const user = userEvent.setup();
      let body: unknown;
      server.use(
        http.post(
          `/api/backend/admin/refund-requests/:referenceId/${action}`,
          async ({ request }) => {
            body = await request.json();
            return HttpResponse.json(buildAdminRefundRequest());
          },
        ),
      );
      renderView();

      await user.click(await screen.findByRole('button', { name: label }));
      const dialog = await screen.findByRole('dialog');
      await user.click(within(dialog).getByRole('button', { name: label }));
      expect(
        await within(dialog).findByText('Escribí al menos 10 caracteres'),
      ).toBeInTheDocument();
      expect(body).toBeUndefined();

      await user.type(
        within(dialog).getByLabelText('Motivo de la decisión'),
        'Verificado con el profesional',
      );
      await user.click(within(dialog).getByRole('button', { name: label }));
      await waitFor(() =>
        expect(body).toEqual({
          decisionReason: 'Verificado con el profesional',
        }),
      );
    },
  );

  it.each([
    [409, 'La solicitud ya fue decidida o se está procesando.'],
    [400, 'El monto supera lo que todavía se puede reembolsar.'],
  ])(
    'CP-WEB-PAY-505: un %i se explica dentro del diálogo',
    async (status, message) => {
      const user = userEvent.setup();
      server.use(
        http.post(
          '/api/backend/admin/refund-requests/:referenceId/approve',
          () => HttpResponse.json({ message: 'x' }, { status }),
        ),
      );
      renderView();

      await user.click(await screen.findByRole('button', { name: 'Aprobar' }));
      const dialog = await screen.findByRole('dialog');
      await user.type(
        within(dialog).getByLabelText('Motivo de la decisión'),
        'Verificado con el profesional',
      );
      await user.click(within(dialog).getByRole('button', { name: 'Aprobar' }));

      expect(await within(dialog).findByRole('alert')).toHaveTextContent(
        message,
      );
    },
  );

  it('CP-WEB-PAY-506: una solicitud decidida muestra el motivo y no ofrece decidir', async () => {
    server.use(
      http.get('/api/backend/admin/refund-requests/:referenceId', () =>
        HttpResponse.json(
          buildAdminRefundRequest({
            status: 'APPROVED',
            decisionReason: 'Corresponde el reembolso',
            decidedBy: 'staff-9',
            decidedAt: '2026-12-21T10:00:00.000Z',
          }),
        ),
      ),
    );
    renderView();

    expect(
      await screen.findByText('Corresponde el reembolso'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Aprobar' }),
    ).not.toBeInTheDocument();
  });
});
