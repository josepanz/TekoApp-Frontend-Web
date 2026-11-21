/**
 * Suite: Propina post-servicio PERCENTAGE/FREE (W3b-8).
 * Casos: CP-WEB-PAY-361..366 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET /tips/config y POST /payments/:id/tip.
 * Trazabilidad: plan maestro §8a pantalla 8; solo un pago cobrado y sin propina previa acepta una.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor } from '@/test/render';
import type { Payment } from '../api';
import { TipCard } from './tip-card';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const payment = (over: Record<string, unknown> = {}) =>
  ({
    referenceId: 'pay-1',
    status: 'COMPLETED',
    amount: 270000,
    currencyCode: 'PYG',
    tip: null,
    ...over,
  }) as unknown as Payment;

function renderCard(p: Payment) {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <TipCard payment={p} />
    </QueryClientProvider>,
  );
}

const config = (over: Record<string, unknown> = {}) =>
  http.get('/api/backend/tips/config', () =>
    HttpResponse.json({
      isEnabled: true,
      isMandatory: false,
      suggestedPercentages: [10, 15, 20],
      allowFreeAmount: true,
      ...over,
    }),
  );

describe('TipCard', () => {
  it('muestra cada porcentaje con el monto calculado en PYG', async () => {
    server.use(config());
    renderCard(payment());

    expect(
      await screen.findByRole('button', { name: /10% · Gs\.?\s?27\.000/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /15% · Gs\.?\s?40\.500/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /20% · Gs\.?\s?54\.000/ }),
    ).toBeInTheDocument();
  });

  it('envía PERCENTAGE con el porcentaje elegido', async () => {
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      config(),
      http.post('/api/backend/payments/pay-1/tip', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    renderCard(payment());

    const chip = await screen.findByRole('button', { name: /15%/ });
    await user.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Enviar propina' }));
    await waitFor(() =>
      expect(body).toEqual({ mode: 'PERCENTAGE', percentage: 15 }),
    );
  });

  it('envía FREE con el monto libre y valida antes de enviar', async () => {
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      config(),
      http.post('/api/backend/payments/pay-1/tip', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    renderCard(payment());

    await user.click(
      await screen.findByRole('button', { name: 'Enviar propina' }),
    );
    expect(
      await screen.findByText('Elegí un porcentaje o ingresá un monto.'),
    ).toBeInTheDocument();
    expect(body).toBeUndefined();

    await user.type(screen.getByLabelText('Monto libre (Gs.)'), '5000');
    await user.click(screen.getByRole('button', { name: 'Enviar propina' }));
    await waitFor(() => expect(body).toEqual({ mode: 'FREE', amount: 5000 }));
  });

  it('con propina ya dada solo agradece; un pago sin cobrar o con propinas deshabilitadas no muestra nada', async () => {
    server.use(config());
    const { unmount } = renderCard(
      payment({
        tip: { amount: 27000, currencyCode: 'PYG', mode: 'PERCENTAGE' },
      }),
    );
    expect(await screen.findByTestId('tip-given')).toHaveTextContent(
      /Dejaste una propina de Gs\.?\s?27\.000/,
    );
    unmount();

    const pending = renderCard(payment({ status: 'PENDING' }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(pending.container).toBeEmptyDOMElement();
    pending.unmount();

    server.use(config({ isEnabled: false }));
    const disabled = renderCard(payment());
    await waitFor(() =>
      expect(screen.queryByTestId('tip-card')).not.toBeInTheDocument(),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(disabled.container).toBeEmptyDOMElement();
  });

  it('muestra error con reintento si falla la configuración', async () => {
    server.use(
      http.get('/api/backend/tips/config', () =>
        HttpResponse.json({ message: 'x' }, { status: 500 }),
      ),
    );
    renderCard(payment());

    expect(
      await screen.findByText(
        'No se pudo cargar la configuración de propinas.',
        undefined,
        { timeout: 4000 },
      ),
    ).toBeInTheDocument();
  });
});
