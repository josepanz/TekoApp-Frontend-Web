/**
 * Suite: captcha en el pago y en el alta de solicitudes (acciones con sesión).
 * Casos: CP-WEB-CAP-064..067 (ver test/qa/casos/CP-CAP.md)
 * Tipo: unitaria (componente)   Prioridad: P0
 * Precondiciones: MSW; widget de guardian reemplazado por `@/test/fake-captcha`.
 * Trazabilidad: captcha en pago y alta de servicio
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CaptchaConfig } from '@/core/captcha/types';
import { CheckoutScreen } from '@/features/payments/components/checkout-screen';
import { RequestServiceForm } from '@/features/request-service/components/request-service-form';
import { ENFORCE_CAPTCHA } from '@/test/captcha-config';
import { fakeCaptcha } from '@/test/fake-captcha';
import { clientModeHandlers } from '@/test/msw/handlers/client-mode';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor } from '@/test/render';
import { CaptchaProvider } from './captcha-context';

vi.mock(
  '@josepanz/guardian-captcha-widget/react',
  () => import('@/test/fake-captcha'),
);
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock('@/features/request-service/components/location-picker-map', () => ({
  LocationPickerMap: () => null,
}));

const payment = {
  referenceId: 'pay-1',
  serviceId: 'svc-1',
  status: 'PENDING',
  amount: 70000,
  totalAmount: 73500,
  currencyCode: 'PYG',
};

function renderWith(ui: ReactElement, config: CaptchaConfig = ENFORCE_CAPTCHA) {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <CaptchaProvider config={config}>{ui}</CaptchaProvider>
    </QueryClientProvider>,
  );
}

/** Registra el `X-Captcha-Token` del alta del pago y de la sesión de checkout. */
function mockCheckout(existing: (typeof payment)[]) {
  const sent: Record<'create' | 'session', (string | null)[]> = {
    create: [],
    session: [],
  };
  server.use(
    http.get('/api/backend/services/svc-1', () =>
      HttpResponse.json({
        referenceId: 'svc-1',
        title: 'Arreglar canilla',
        status: 'COMPLETED',
        finalAmount: 70000,
        professional: {
          referenceId: 'pro-1',
          user: { firstName: 'Pro', lastName: 'Aprobado' },
        },
      }),
    ),
    http.get('/api/backend/payments/me', () => HttpResponse.json(existing)),
    http.post('/api/backend/payments', ({ request }) => {
      sent.create.push(request.headers.get('x-captcha-token'));
      return HttpResponse.json(payment, { status: 201 });
    }),
    http.post('/api/backend/payments/pay-1/checkout-session', ({ request }) => {
      sent.session.push(request.headers.get('x-captcha-token'));
      return HttpResponse.json(
        {
          integrityToken: 'jwt',
          sessionId: 's1',
          expirationDate: '2027-01-01T00:00:00.000Z',
          checkoutFormAction: 'https://checkout.example.test/embed',
          checkoutOrigin: 'https://checkout.example.test',
        },
        { status: 201 },
      );
    }),
  );
  return sent;
}

beforeEach(() => {
  fakeCaptcha.issuesTokens = true;
  vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe('captcha en acciones con sesión', () => {
  it('CP-WEB-CAP-064 un pago nuevo manda el token en el alta y no en la sesión', async () => {
    const user = userEvent.setup();
    const sent = mockCheckout([]);
    renderWith(<CheckoutScreen serviceId="svc-1" />);

    await user.click(await screen.findByRole('button', { name: /Pagar Gs/ }));

    await waitFor(() => expect(sent.session).toEqual([null]));
    expect(sent.create).toEqual(['fake-captcha-payment-1']);
  });

  it('CP-WEB-CAP-065 un pago pendiente manda el token al abrir la sesión', async () => {
    const user = userEvent.setup();
    const sent = mockCheckout([payment]);
    renderWith(<CheckoutScreen serviceId="svc-1" />);

    await user.click(
      await screen.findByRole('button', { name: /Continuar el pago/ }),
    );

    await waitFor(() =>
      expect(sent.session).toEqual(['fake-captcha-payment-1']),
    );
    expect(sent.create).toEqual([]);
  });

  it('CP-WEB-CAP-066 con la acción apagada no hay widget aunque las cuentas lo exijan', async () => {
    mockCheckout([]);
    renderWith(<CheckoutScreen serviceId="svc-1" />, {
      ...ENFORCE_CAPTCHA,
      actionModes: { payment: 'off', service_create: 'off' },
    } as CaptchaConfig);

    await screen.findByRole('button', { name: /Pagar Gs/ });
    expect(screen.queryByTestId('fake-captcha')).toBeNull();
  });

  it('CP-WEB-CAP-067 el alta de la solicitud usa la acción service_create', async () => {
    server.use(...clientModeHandlers);
    renderWith(<RequestServiceForm />);

    expect(await screen.findByTestId('fake-captcha')).toHaveTextContent(
      'service_create',
    );
  });
});
