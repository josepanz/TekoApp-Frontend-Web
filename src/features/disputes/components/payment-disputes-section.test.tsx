/**
 * Suite: Disputas del cliente sobre un pago: abrir, seguimiento y retirar (W3b-7).
 * Casos: CP-WEB-PAY-331..336 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET/POST /payments/:id/disputes y POST .../withdraw.
 * Trazabilidad: plan maestro §8a pantalla 7; una sola disputa activa por pago; retirar solo OPEN.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { PaymentDisputesSection } from './payment-disputes-section';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const URL_BASE = '/api/backend/payments/pay-1/disputes';

const dispute = (over: Record<string, unknown> = {}) => ({
  referenceId: 'd-1',
  paymentReferenceId: 'pay-1',
  reason: 'POOR_SERVICE_QUALITY',
  description: 'No quedó bien el trabajo realizado',
  evidenceKeys: [],
  status: 'OPEN',
  openedBy: { referenceId: 'u-1', firstName: 'Cliente', lastName: 'A' },
  createdAt: '2026-11-20T15:00:00.000Z',
  ...over,
});

function renderSection(paymentStatus = 'COMPLETED') {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <PaymentDisputesSection paymentId="pay-1" paymentStatus={paymentStatus} />
    </QueryClientProvider>,
  );
}

const list = (data: unknown[]) =>
  http.get(URL_BASE, () => HttpResponse.json({ data }));

describe('PaymentDisputesSection', () => {
  it('sin disputas en un pago cobrado ofrece abrir una', async () => {
    server.use(list([]));
    renderSection();

    expect(
      await screen.findByText('No hay disputas sobre este pago'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Abrir disputa' }),
    ).toBeInTheDocument();
  });

  it('un pago no cobrado no se puede disputar', async () => {
    server.use(list([]));
    renderSection('PENDING');

    expect(
      await screen.findByText('Solo se puede disputar un pago ya cobrado.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Abrir disputa' }),
    ).not.toBeInTheDocument();
  });

  it('valida la descripción y abre la disputa con motivo y descripción', async () => {
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      list([]),
      http.post(URL_BASE, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(dispute(), { status: 201 });
      }),
    );
    renderSection();

    await user.click(
      await screen.findByRole('button', { name: 'Abrir disputa' }),
    );
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('¿Qué pasó?'), 'corto');
    await user.click(
      within(dialog).getByRole('button', { name: 'Abrir disputa' }),
    );
    expect(
      await within(dialog).findByText('Contanos con al menos 10 caracteres'),
    ).toBeInTheDocument();
    expect(body).toBeUndefined();

    await user.clear(within(dialog).getByLabelText('¿Qué pasó?'));
    await user.type(
      within(dialog).getByLabelText('¿Qué pasó?'),
      'El trabajo quedó incompleto y con filtraciones',
    );
    await user.click(
      within(dialog).getByRole('button', { name: 'Abrir disputa' }),
    );
    await waitFor(() =>
      expect(body).toEqual({
        reason: 'POOR_SERVICE_QUALITY',
        description: 'El trabajo quedó incompleto y con filtraciones',
      }),
    );
  });

  it('con una disputa activa no se ofrece abrir otra; una OPEN se puede retirar tras confirmar', async () => {
    const user = userEvent.setup();
    let withdrawn = '';
    server.use(
      list([dispute()]),
      http.post(`${URL_BASE}/:id/withdraw`, ({ params }) => {
        withdrawn = String(params.id);
        return HttpResponse.json(dispute({ status: 'WITHDRAWN' }));
      }),
    );
    renderSection();

    expect(await screen.findByTestId('dispute-OPEN')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Abrir disputa' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retirar disputa' }));
    await user.click(
      await screen.findByRole('button', { name: 'Sí, retirar' }),
    );
    await waitFor(() => expect(withdrawn).toBe('d-1'));
  });

  it('en revisión muestra quién la revisa y no permite retirarla; resuelta muestra la resolución', async () => {
    server.use(
      list([
        dispute({
          referenceId: 'd-2',
          status: 'UNDER_REVIEW',
          adjudicatedBy: {
            referenceId: 's-1',
            firstName: 'Admin',
            lastName: 'TekoApp',
          },
        }),
        dispute({
          referenceId: 'd-3',
          status: 'RESOLVED',
          resolution: 'PARTIAL_REFUND',
          refundAmount: 20000,
          resolutionNotes: 'Reembolso parcial por calidad',
        }),
      ]),
    );
    renderSection();

    expect(
      await screen.findByText('En revisión por Admin TekoApp'),
    ).toBeInTheDocument();
    const resolved = screen.getByTestId('dispute-RESOLVED');
    expect(resolved).toHaveTextContent('Reembolso parcial');
    expect(resolved).toHaveTextContent(/Gs\.?\s?20\.000/);
    expect(
      screen.queryByRole('button', { name: 'Retirar disputa' }),
    ).not.toBeInTheDocument();
  });

  it('muestra el error con reintento si no carga', async () => {
    server.use(
      http.get(URL_BASE, () =>
        HttpResponse.json({ message: 'x' }, { status: 500 }),
      ),
    );
    renderSection();

    expect(
      await screen.findByText(
        'No se pudieron cargar las disputas de este pago.',
        undefined,
        {
          timeout: 4000,
        },
      ),
    ).toBeInTheDocument();
  });
});
