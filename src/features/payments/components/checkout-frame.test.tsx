/**
 * Suite: Checkout embebido (iframe + postMessage + polling) (W3b-4).
 * Casos: CP-WEB-GW-201..206 (ver test/qa/casos/CP-GW.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: msw con GET /payments/:id/status; `HTMLFormElement.submit` simulado (jsdom no navega).
 * Trazabilidad: openspec/ecosystem/dinelco-checkout-spec.md (modo embebido): validar event.origin, el evento es solo UI,
 *   confirmación real por polling hasta COMPLETED/FAILED con timeout y reintento.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { act } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor } from '@/test/render';
import type { CheckoutSession } from '../api';
import { CheckoutFrame } from './checkout-frame';

const ORIGIN = 'https://checkout.example.test';
const session: CheckoutSession = {
  integrityToken: 'jwt-token-123',
  sessionId: 'sess-1',
  expirationDate: '2026-11-21T00:00:00.000Z',
  checkoutFormAction: `${ORIGIN}/embed`,
  checkoutOrigin: ORIGIN,
};

let submit: () => void;

beforeEach(() => {
  submit = vi.fn<() => void>();
  vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(submit);
});
afterEach(() => vi.restoreAllMocks());

function renderFrame(
  over: Partial<{ onRetry: () => void; timeout: number }> = {},
) {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <CheckoutFrame
        paymentId="pay-1"
        amount={105000}
        currencyCode="PYG"
        session={session}
        onRetry={over.onRetry ?? (() => {})}
        pollIntervalMs={20}
        pollTimeoutMs={over.timeout ?? 400}
      />
    </QueryClientProvider>,
  );
}

function postFromOrigin(origin: string, data: unknown) {
  act(() => {
    window.dispatchEvent(new MessageEvent('message', { origin, data }));
  });
}

const status = (value: string, extra: Record<string, unknown> = {}) =>
  http.get('/api/backend/payments/pay-1/status', () =>
    HttpResponse.json({ referenceId: 'pay-1', status: value, ...extra }),
  );

describe('CheckoutFrame', () => {
  it('arma el iframe y un form POST con el JWT y lo envía al montar', () => {
    server.use(status('PENDING'));
    const { container } = renderFrame();

    const iframe = screen.getByTitle('Formulario seguro de pago');
    expect(iframe).toHaveAttribute('name', 'dinelcoCheckout');
    const form = container.querySelector('form');
    expect(form).toHaveAttribute('method', 'POST');
    expect(form).toHaveAttribute('target', 'dinelcoCheckout');
    expect(form).toHaveAttribute('action', `${ORIGIN}/embed`);
    expect(form?.querySelector('input[name="JWT"]')).toHaveValue(
      'jwt-token-123',
    );
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it('el iframe solo puede navegar la ventana principal tras una acción del usuario', () => {
    server.use(status('PENDING'));
    renderFrame();

    const tokens = screen
      .getByTitle('Formulario seguro de pago')
      .getAttribute('sandbox')
      ?.split(' ');
    expect(tokens).toContain('allow-top-navigation-by-user-activation');
    expect(tokens).not.toContain('allow-top-navigation');
  });

  it('ignora mensajes de otro origen: no cambia de estado ni consulta el estado', async () => {
    let polled = 0;
    server.use(
      http.get('/api/backend/payments/pay-1/status', () => {
        polled += 1;
        return HttpResponse.json({ referenceId: 'pay-1', status: 'COMPLETED' });
      }),
    );
    renderFrame();

    postFromOrigin('https://evil.example.test', {
      paymentStatus: 'payment.success',
    });
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(screen.queryByTestId('checkout-processing')).not.toBeInTheDocument();
    expect(screen.queryByTestId('checkout-completed')).not.toBeInTheDocument();
    expect(polled).toBe(0);
  });

  it('payment.success muestra "Procesando pago…" y confirma solo cuando el backend dice COMPLETED', async () => {
    let calls = 0;
    server.use(
      http.get('/api/backend/payments/pay-1/status', () => {
        calls += 1;
        return HttpResponse.json({
          referenceId: 'pay-1',
          status: calls < 3 ? 'PENDING' : 'COMPLETED',
        });
      }),
    );
    renderFrame();

    postFromOrigin(ORIGIN, { paymentStatus: 'payment.success' });
    expect(await screen.findByText('Procesando pago…')).toBeInTheDocument();
    // El evento NO confirma: sigue "procesando" mientras el estado es PENDING.
    expect(screen.queryByTestId('checkout-completed')).not.toBeInTheDocument();

    const done = await screen.findByTestId('checkout-completed');
    expect(done).toHaveTextContent(/Gs\.?\s?105\.000/);
    expect(screen.getByRole('button', { name: 'Ver recibo' })).toHaveAttribute(
      'href',
      '/mis-pagos/pay-1',
    );
    expect(calls).toBeGreaterThanOrEqual(3);
  });

  it('payment.failed muestra el rechazo con el motivo y permite reintentar', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    server.use(status('FAILED', { failureReason: 'Tarjeta rechazada' }));
    renderFrame({ onRetry });

    postFromOrigin(ORIGIN, {
      paymentStatus: 'payment.failed',
      data: { message: 'Pago rechazado' },
    });

    const failed = await screen.findByTestId('checkout-failed');
    await waitFor(() => expect(failed).toHaveTextContent('Tarjeta rechazada'));
    await user.click(screen.getByRole('button', { name: 'Intentar de nuevo' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('un FAILED del backend tras payment.success también se informa como fallo', async () => {
    server.use(status('FAILED', { failureReason: 'Fondos insuficientes' }));
    renderFrame();

    postFromOrigin(ORIGIN, { paymentStatus: 'payment.success' });

    expect(await screen.findByTestId('checkout-failed')).toHaveTextContent(
      'Fondos insuficientes',
    );
  });

  it('si el estado no llega a terminal antes del timeout, avisa y deja reintentar la verificación', async () => {
    const user = userEvent.setup();
    server.use(status('PENDING'));
    renderFrame({ timeout: 150 });

    postFromOrigin(ORIGIN, { paymentStatus: 'payment.success' });

    const timeout = await screen.findByTestId('checkout-timeout');
    expect(timeout).toHaveTextContent('Todavía no recibimos la confirmación');
    expect(timeout).toHaveTextContent('no vuelvas a pagar');
    expect(
      screen.getByRole('button', { name: 'Ir a Mis pagos' }),
    ).toHaveAttribute('href', '/mis-pagos');

    await user.click(
      screen.getByRole('button', { name: 'Reintentar verificación' }),
    );
    expect(
      await screen.findByTestId('checkout-processing'),
    ).toBeInTheDocument();
  });
});
