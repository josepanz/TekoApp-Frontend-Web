/**
 * Suite: Recibo del pago imprimible (W3b-8).
 * Casos: CP-WEB-PAY-371..374 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P2
 * Precondiciones: msw con GET /payments/:id y GET /tips/config.
 * Trazabilidad: plan maestro §8a pantalla 8; el recibo solo existe para pagos cobrados.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen } from '@/test/render';
import { PaymentReceipt } from './payment-receipt';

const payment = (over: Record<string, unknown> = {}) => ({
  referenceId: 'pay-1',
  transactionId: 'txn-123',
  status: 'COMPLETED',
  paymentMethod: 'CREDIT_CARD',
  amount: 270000,
  platformFee: 13500,
  fee: 0,
  tax: 0,
  totalAmount: 283500,
  currencyCode: 'PYG',
  createdAt: '2026-11-20T15:00:00.000Z',
  paidAt: '2026-11-20T15:05:00.000Z',
  externalTransactionId: '952808997515',
  paymentDetails: { authorizationCode: '515632' },
  tip: null,
  ...over,
});

function renderReceipt() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <PaymentReceipt id="pay-1" />
    </QueryClientProvider>,
  );
}

const mock = (p: Record<string, unknown>) =>
  server.use(
    http.get('/api/backend/payments/pay-1', () => HttpResponse.json(p)),
    http.get('/api/backend/tips/config', () =>
      HttpResponse.json({
        isEnabled: true,
        isMandatory: false,
        suggestedPercentages: [10],
        allowFreeAmount: true,
      }),
    ),
  );

describe('PaymentReceipt', () => {
  it('muestra el desglose en PYG, los datos de la operación y la propina', async () => {
    mock(
      payment({
        tip: { amount: 27000, currencyCode: 'PYG', mode: 'PERCENTAGE' },
        refundDetails: { refundedAmount: 20000 },
        status: 'PARTIAL_REFUNDED',
      }),
    );
    renderReceipt();

    const receipt = await screen.findByTestId('receipt');
    expect(receipt).toHaveTextContent('Referencia txn-123');
    expect(receipt).toHaveTextContent('Tarjeta de crédito');
    expect(receipt).toHaveTextContent('952808997515');
    expect(receipt).toHaveTextContent('515632');
    expect(receipt).toHaveTextContent(/Monto del servicioGs\.?\s?270\.000/);
    expect(receipt).toHaveTextContent(
      /Comisión de la plataformaGs\.?\s?13\.500/,
    );
    expect(receipt).toHaveTextContent(/Total pagadoGs\.?\s?283\.500/);
    expect(receipt).toHaveTextContent(/PropinaGs\.?\s?27\.000/);
    expect(receipt).toHaveTextContent(/Reembolsado−Gs\.?\s?20\.000/);
    expect(receipt).toHaveTextContent('Reembolso parcial');
  });

  it('imprime con window.print', async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    mock(payment());
    renderReceipt();

    await user.click(
      await screen.findByRole('button', { name: 'Imprimir o guardar PDF' }),
    );
    expect(print).toHaveBeenCalledTimes(1);
    print.mockRestore();
  });

  it('un pago pendiente no tiene recibo todavía', async () => {
    mock(payment({ status: 'PENDING' }));
    renderReceipt();

    expect(
      await screen.findByText('Todavía no hay recibo'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('receipt')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Imprimir o guardar PDF' }),
    ).not.toBeInTheDocument();
  });

  it('muestra error con reintento si el pago no carga', async () => {
    server.use(
      http.get('/api/backend/payments/pay-1', () =>
        HttpResponse.json({ message: 'x' }, { status: 403 }),
      ),
    );
    renderReceipt();

    expect(
      await screen.findByText('No se pudo cargar el recibo.', undefined, {
        timeout: 4000,
      }),
    ).toBeInTheDocument();
  });
});
