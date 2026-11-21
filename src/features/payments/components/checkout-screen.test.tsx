/**
 * Suite: Pantalla de pago `/mis-servicios/[id]/pagar` (W3b-4).
 * Casos: CP-WEB-GW-211..218 (ver test/qa/casos/CP-GW.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: msw con GET services/:id, GET payments/me, POST payments y POST checkout-session.
 * Trazabilidad: plan maestro §8a pantalla 4; servicio no COMPLETED -> 409; 503 sin pasarela.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor } from '@/test/render';
import { CheckoutScreen } from './checkout-screen';

const service = (over: Record<string, unknown> = {}) => ({
  referenceId: 'svc-1',
  title: 'Arreglar canilla',
  status: 'COMPLETED',
  finalAmount: 70000,
  totalAmount: null,
  professional: {
    referenceId: 'pro-1',
    user: { firstName: 'Pro', lastName: 'Aprobado' },
  },
  ...over,
});

const payment = (over: Record<string, unknown> = {}) => ({
  referenceId: 'pay-1',
  serviceId: 'svc-1',
  status: 'PENDING',
  amount: 70000,
  platformFee: 3500,
  fee: 0,
  tax: 0,
  totalAmount: 73500,
  currencyCode: 'PYG',
  ...over,
});

const session = {
  integrityToken: 'jwt',
  sessionId: 's1',
  expirationDate: '2026-11-21T00:00:00.000Z',
  checkoutFormAction: 'https://checkout.example.test/embed',
  checkoutOrigin: 'https://checkout.example.test',
};

beforeEach(() => {
  vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

function renderScreen() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <CheckoutScreen serviceId="svc-1" />
    </QueryClientProvider>,
  );
}

function mock(
  svc: Record<string, unknown>,
  payments: Record<string, unknown>[],
) {
  server.use(
    http.get('/api/backend/services/svc-1', () => HttpResponse.json(svc)),
    http.get('/api/backend/payments/me', () => HttpResponse.json(payments)),
  );
}

describe('CheckoutScreen', () => {
  it('bloquea el pago de un servicio no completado con un mensaje claro y sin botón de pagar', async () => {
    mock(service({ status: 'IN_PROGRESS' }), []);
    renderScreen();

    const blocked = await screen.findByTestId('checkout-blocked');
    expect(blocked).toHaveTextContent('Todavía no podés pagar este servicio');
    expect(blocked).toHaveTextContent('Estado actual: En curso');
    expect(
      screen.queryByRole('button', { name: /Pagar/ }),
    ).not.toBeInTheDocument();
  });

  it('un servicio ya pagado ofrece el recibo y no vuelve a cobrar', async () => {
    mock(service(), [payment({ status: 'COMPLETED' })]);
    renderScreen();

    expect(await screen.findByTestId('checkout-already-paid')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Ver recibo' })).toHaveAttribute(
      'href',
      '/mis-pagos/pay-1',
    );
  });

  it('crea un solo pago aunque se haga doble click y abre el checkout embebido', async () => {
    const user = userEvent.setup();
    let created = 0;
    let body: Record<string, unknown> = {};
    mock(service(), []);
    server.use(
      http.post('/api/backend/payments', async ({ request }) => {
        created += 1;
        body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(payment(), { status: 201 });
      }),
      http.post('/api/backend/payments/pay-1/checkout-session', () =>
        HttpResponse.json(session, { status: 201 }),
      ),
    );
    renderScreen();

    const button = await screen.findByRole('button', {
      name: /Pagar Gs\.?\s?70\.000/,
    });
    await user.dblClick(button);

    expect(
      await screen.findByTitle('Formulario seguro de pago'),
    ).toBeInTheDocument();
    expect(created).toBe(1);
    expect(body).toMatchObject({
      serviceId: 'svc-1',
      professionalId: 'pro-1',
      currencyCode: 'PYG',
    });
    // DEF-BE-058: el cliente ya no manda el monto, lo calcula el backend.
    expect(body).not.toHaveProperty('amount');
    expect(body.promotionCode).toBeUndefined();
  });

  it('retoma el pago PENDING existente sin crear otro', async () => {
    const user = userEvent.setup();
    let created = 0;
    mock(service(), [payment()]);
    server.use(
      http.post('/api/backend/payments', () => {
        created += 1;
        return HttpResponse.json(payment(), { status: 201 });
      }),
      http.post('/api/backend/payments/pay-1/checkout-session', () =>
        HttpResponse.json(session, { status: 201 }),
      ),
    );
    renderScreen();

    await user.click(
      await screen.findByRole('button', { name: /Continuar el pago/ }),
    );

    expect(
      await screen.findByTitle('Formulario seguro de pago'),
    ).toBeInTheDocument();
    expect(created).toBe(0);
  });

  it('503 sin pasarela configurada muestra un mensaje claro y deja reintentar', async () => {
    const user = userEvent.setup();
    mock(service(), [payment()]);
    server.use(
      http.post('/api/backend/payments/pay-1/checkout-session', () =>
        HttpResponse.json(
          {
            success: false,
            error: {
              code: 503,
              message: 'Gateway no configurado',
              error: 'Service Unavailable',
              errorCode: 'PAYMENT_GATEWAY_NOT_CONFIGURED',
              timestamp: '',
              path: '',
            },
          },
          { status: 503 },
        ),
      ),
    );
    renderScreen();

    await user.click(
      await screen.findByRole('button', { name: /Continuar el pago/ }),
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(
      'El pago online no está disponible por el momento',
    );
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /Continuar el pago/ }),
      ).toBeEnabled(),
    );
  });

  it('muestra error con reintento cuando el servicio no carga', async () => {
    server.use(
      http.get('/api/backend/services/svc-1', () =>
        HttpResponse.json({ message: 'no' }, { status: 403 }),
      ),
      http.get('/api/backend/payments/me', () => HttpResponse.json([])),
    );
    renderScreen();

    expect(
      await screen.findByText('No se pudo cargar el servicio a pagar.'),
    ).toBeInTheDocument();
  });
});

describe('CheckoutScreen con cupón', () => {
  it('aplica el cupón, muestra el descuento y crea el pago mandando el código (el backend calcula el monto)', async () => {
    const user = userEvent.setup();
    let body: Record<string, unknown> = {};
    mock(service(), []);
    server.use(
      http.post('/api/backend/promotions/validate', () =>
        HttpResponse.json(
          { isValid: true, discountAmount: 7000 },
          { status: 201 },
        ),
      ),
      http.post('/api/backend/promotions/apply', () =>
        HttpResponse.json(
          { success: true, discountAmount: 7000, finalAmount: 63000 },
          { status: 201 },
        ),
      ),
      http.post('/api/backend/payments', async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(
          payment({ amount: 63000, totalAmount: 66150 }),
          {
            status: 201,
          },
        );
      }),
      http.post('/api/backend/payments/pay-1/checkout-session', () =>
        HttpResponse.json(session, { status: 201 }),
      ),
    );
    renderScreen();

    await user.type(await screen.findByLabelText('Cupón de descuento'), 'DIEZ');
    await user.click(screen.getByRole('button', { name: 'Validar' }));
    await user.click(
      await screen.findByRole('button', { name: 'Aplicar cupón' }),
    );

    const discount = await screen.findByTestId('coupon-discount');
    expect(discount).toHaveTextContent(/Descuento \(DIEZ\)/);
    expect(discount).toHaveTextContent(/Gs\.?\s?7\.000/);
    expect(screen.getByTestId('payment-breakdown')).toHaveTextContent(
      /Total a pagarGs\.?\s?63\.000/,
    );

    await user.click(
      screen.getByRole('button', { name: /Pagar Gs\.?\s?63\.000/ }),
    );
    expect(
      await screen.findByTitle('Formulario seguro de pago'),
    ).toBeInTheDocument();
    expect(body.promotionCode).toBe('DIEZ');
    expect(body).not.toHaveProperty('amount');
  });

  it('con un pago PENDING previo no ofrece cupón (el monto del pago es inmutable) y lo explica', async () => {
    mock(service(), [payment()]);
    renderScreen();

    expect(await screen.findByTestId('coupon-locked')).toHaveTextContent(
      /ya tenés un pago pendiente/i,
    );
    expect(screen.queryByTestId('coupon-box')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: /Continuar el pago de Gs\.?\s?73\.500/,
      }),
    ).toBeInTheDocument();
  });
});
