/**
 * Suite: el pagador solicita un reembolso desde el detalle de su pago y sigue su estado.
 * Casos: CP-WEB-PAY-507..510 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: msw con GET /refund-requests/me y los POST de solicitud y cancelación.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import {
  buildRefundRequest,
  pageOfRequests,
} from '@/test/msw/handlers/refund-requests';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { PaymentRefundRequestsSection } from './payment-refund-requests-section';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const PAYMENT = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';

function renderSection(status = 'COMPLETED' as const, refundable = 150000) {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <PaymentRefundRequestsSection
        paymentId={PAYMENT}
        paymentStatus={status}
        refundableAmount={refundable}
        currencyCode="PYG"
      />
    </QueryClientProvider>,
  );
}

const mine = (...items: ReturnType<typeof buildRefundRequest>[]) =>
  http.get('/api/backend/refund-requests/me', () =>
    HttpResponse.json(pageOfRequests(items)),
  );

describe('PaymentRefundRequestsSection', () => {
  it('CP-WEB-PAY-507: solicita con motivo y monto opcional', async () => {
    const user = userEvent.setup();
    const bodies: unknown[] = [];
    server.use(
      mine(),
      http.post(
        `/api/backend/payments/${PAYMENT}/refund-requests`,
        async ({ request }) => {
          bodies.push(await request.json());
          return HttpResponse.json(buildRefundRequest(), { status: 201 });
        },
      ),
    );
    renderSection();

    await user.click(
      await screen.findByRole('button', { name: 'Solicitar reembolso' }),
    );
    const dialog = await screen.findByRole('dialog');
    await user.type(
      within(dialog).getByLabelText('¿Por qué pedís el reembolso?'),
      'El trabajo quedó sin terminar',
    );
    await user.click(
      within(dialog).getByRole('button', { name: 'Enviar solicitud' }),
    );

    await waitFor(() =>
      expect(bodies).toEqual([{ reason: 'El trabajo quedó sin terminar' }]),
    );
  });

  it('CP-WEB-PAY-508: con una pendiente la muestra, permite cancelarla y no deja pedir otra', async () => {
    const user = userEvent.setup();
    let cancelled = '';
    server.use(
      mine(
        buildRefundRequest({ amount: 5000 }),
        buildRefundRequest({
          referenceId: 'ajena',
          paymentReferenceId: 'otro',
        }),
      ),
      http.post(
        '/api/backend/refund-requests/:referenceId/cancel',
        ({ params }) => {
          cancelled = String(params.referenceId);
          return HttpResponse.json(buildRefundRequest({ status: 'CANCELLED' }));
        },
      ),
    );
    renderSection();

    expect(await screen.findAllByText('Pendiente')).toHaveLength(1);
    expect(
      screen.queryByRole('button', { name: 'Solicitar reembolso' }),
    ).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Cancelar solicitud' }),
    );
    await waitFor(() => expect(cancelled).toBe('rr-1'));
  });

  it('CP-WEB-PAY-509: muestra la decisión con el motivo del equipo y permite volver a pedir', async () => {
    server.use(
      mine(
        buildRefundRequest({
          status: 'REJECTED',
          decisionReason: 'El servicio figura completado',
        }),
      ),
    );
    renderSection();

    expect(
      await screen.findByText(/El servicio figura completado/),
    ).toBeInTheDocument();
    expect(screen.getByText('Rechazada')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Solicitar reembolso' }),
    ).toBeInTheDocument();
  });

  it('CP-WEB-PAY-510: sin saldo ni solicitudes no muestra nada', async () => {
    server.use(mine());
    const { container } = renderSection('COMPLETED', 0);

    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });
});
