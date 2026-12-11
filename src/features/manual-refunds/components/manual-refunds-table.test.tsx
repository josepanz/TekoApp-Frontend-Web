/**
 * Suite: Cola de reembolsos manuales del staff con confirmación con nota (W3b-7).
 * Casos: CP-WEB-PAY-351..353 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET /admin/payments/refunds/pending-manual y POST .../confirm.
 * Trazabilidad: plan maestro §8a pantalla 7; openspec/ecosystem/dinelco-checkout-spec.md (reembolsos agnósticos al proveedor).
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { ManualRefundsTable } from './manual-refunds-table';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const refund = {
  transactionId: 'refund-tx-1',
  paymentId: 'payment-uuid-1234',
  amount: 20000,
  reason: 'DISPUTE_RESOLUTION',
  refundReason: 'Reembolso parcial por calidad',
  createdAt: '2026-11-20T15:00:00.000Z',
};

function renderTable() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ManualRefundsTable />
    </QueryClientProvider>,
  );
}

describe('ManualRefundsTable', () => {
  it('lista los reembolsos pendientes con monto en PYG y motivo', async () => {
    server.use(
      http.get('/api/backend/admin/payments/refunds/pending-manual', () =>
        HttpResponse.json([refund]),
      ),
    );
    renderTable();

    const row = (
      await screen.findByText('Reembolso parcial por calidad')
    ).closest('tr')!;
    expect(row).toHaveTextContent(/Gs\.?\s?20\.000/);
    expect(within(row).getByRole('link')).toHaveAttribute(
      'href',
      '/admin/payments/payment-uuid-1234',
    );
  });

  it('exige una nota y confirma con POST al pago y reembolso correctos', async () => {
    const user = userEvent.setup();
    let url = '';
    let body: unknown;
    server.use(
      http.get('/api/backend/admin/payments/refunds/pending-manual', () =>
        HttpResponse.json([refund]),
      ),
      http.post(
        '/api/backend/admin/payments/:paymentId/refunds/:refundId/confirm',
        async ({ request, params }) => {
          url = `${String(params.paymentId)}/${String(params.refundId)}`;
          body = await request.json();
          return HttpResponse.json({ referenceId: 'payment-uuid-1234' });
        },
      ),
    );
    renderTable();

    await user.click(
      await screen.findByRole('button', { name: /Confirmar la transferencia/ }),
    );
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar' }));
    expect(
      await within(dialog).findByText('Escribí al menos 5 caracteres'),
    ).toBeInTheDocument();
    expect(body).toBeUndefined();

    await user.type(
      within(dialog).getByLabelText('Nota de la transferencia'),
      'SIPAP 21/11 comprobante 12345',
    );
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar' }));
    await waitFor(() =>
      expect(body).toEqual({ note: 'SIPAP 21/11 comprobante 12345' }),
    );
    expect(url).toBe('payment-uuid-1234/refund-tx-1');
  });

  it('muestra el estado vacío y el de error', async () => {
    server.use(
      http.get('/api/backend/admin/payments/refunds/pending-manual', () =>
        HttpResponse.json([]),
      ),
    );
    const { unmount } = renderTable();
    expect(
      await screen.findByText('No hay reembolsos manuales pendientes'),
    ).toBeInTheDocument();
    unmount();

    server.use(
      http.get('/api/backend/admin/payments/refunds/pending-manual', () =>
        HttpResponse.json({ message: 'x' }, { status: 500 }),
      ),
    );
    renderTable();
    expect(
      await screen.findByText(
        'No se pudo cargar la cola de reembolsos manuales.',
        undefined,
        {
          timeout: 4000,
        },
      ),
    ).toBeInTheDocument();
  });
});
