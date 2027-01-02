/**
 * Suite: detalle de pago de admin (`/admin/payments/[id]`) y reembolsos sucesivos.
 * Casos: CP-WEB-PAY-205..206 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria (componente + msw)   Prioridad: P2
 * Precondiciones: handlers msw de pagos; permiso admin:all mockeado.
 * Trazabilidad: DEF-WEB-016 (sin reembolso tras un parcial).
 *
 * Ampliado (UI-WEB-008): enums traducidos, nombres de las partes, description list y timeline.
 * Casos: CP-WEB-UI-107. Tipo: unitaria   Prioridad: P1
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/render';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildPayment, paymentsHandlers } from '@/test/msw/handlers/payments';
import { buildService } from '@/test/msw/handlers/services';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { PaymentDetailView } from './payment-detail-view';

function mockScope(permissions: string[]) {
  server.use(
    http.get('/api/backend/auth/scope', () => {
      return HttpResponse.json({
        permissions: permissions.map((name) => ({ name })),
        roles: [],
      });
    }),
  );
}

beforeEach(() => {
  server.use(...paymentsHandlers);
  mockScope(['admin:all']);
});

function renderDetailView(id: string) {
  const queryClient = createTestQueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <PaymentDetailView id={id} />
    </QueryClientProvider>,
  );
  return queryClient;
}

describe('PaymentDetailView', () => {
  it('no renderiza nada si el usuario no tiene permiso de auditoría', async () => {
    // Arrange
    mockScope([]);

    // Act
    const queryClient = renderDetailView(
      'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    );

    // Assert
    await waitFor(() =>
      expect(queryClient.getQueryState(['auth', 'scope'])?.status).toBe(
        'success',
      ),
    );
    expect(screen.queryByText('Pago txn-uuid-abc')).not.toBeInTheDocument();
  });

  it('muestra los datos del pago una vez cargado', async () => {
    // Arrange & Act
    renderDetailView('f47ac10b-58cc-4372-a567-0e02b2c3d479');

    // Assert
    expect(
      await screen.findByText('Pago txn-uuid-abc', {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(screen.getByText('#u1a2b3c4', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('#p5a2b3c4', { exact: false })).toBeInTheDocument();
    // Enums traducidos, no el valor crudo del backend.
    expect(screen.getByText('Tarjeta de crédito')).toBeInTheDocument();
    expect(screen.queryByText('CREDIT_CARD')).toBeNull();
    expect(screen.getByText('Stripe')).toBeInTheDocument();
    expect(screen.getByText('Pagado')).toBeInTheDocument();
  });

  it('muestra la pasarela real (Dinelco) por encima del proveedor lógico', async () => {
    server.use(
      http.get('/api/backend/payments/:id', () =>
        HttpResponse.json(buildPayment({ gatewayProvider: 'DINELCO' })),
      ),
    );

    renderDetailView('f47ac10b-58cc-4372-a567-0e02b2c3d479');

    expect(await screen.findByText('Dinelco')).toBeInTheDocument();
    expect(screen.queryByText('Stripe')).toBeNull();
  });

  it('resuelve los nombres de cliente y profesional desde el servicio, con link al detalle', async () => {
    server.use(
      http.get('/api/backend/services/:id', () =>
        HttpResponse.json(buildService()),
      ),
    );

    renderDetailView('f47ac10b-58cc-4372-a567-0e02b2c3d479');

    const service = buildService();
    const customerName = `${service.users.firstName} ${service.users.lastName}`;
    const customer = await screen.findByRole('link', { name: customerName });
    expect(customer).toHaveAttribute(
      'href',
      `/admin/users/${service.users.referenceId}`,
    );
  });

  it('presenta los montos en una description list con el total destacado', async () => {
    renderDetailView('f47ac10b-58cc-4372-a567-0e02b2c3d479');

    await screen.findByText('Pago txn-uuid-abc');
    const labels = Array.from(document.querySelectorAll('dt')).map(
      (node) => node.textContent,
    );
    expect(labels).toEqual(
      expect.arrayContaining(['Monto', 'Comisión', 'Total']),
    );
    expect(screen.getByText('Total').closest('div')?.className).toMatch(
      /col-span-2/,
    );
  });

  it('arma el timeline con creado, pagado y reembolso', async () => {
    server.use(
      http.get('/api/backend/payments/:id', () =>
        HttpResponse.json(
          buildPayment({
            paidAt: '2026-06-17T14:05:00Z',
            refund: {
              transactionId: 'rf-1',
              amount: 50000,
              method: 'MANUAL',
              status: 'PENDING_MANUAL',
            } as never,
          }),
        ),
      ),
    );

    renderDetailView('f47ac10b-58cc-4372-a567-0e02b2c3d479');

    const timeline = await screen.findByRole('list', {}, { timeout: 3000 });
    const items = Array.from(timeline.querySelectorAll('li')).map(
      (item) => item.textContent ?? '',
    );
    expect(items[0]).toContain('Pago creado');
    expect(items[1]).toContain('Pago acreditado');
    expect(items[2]).toContain('Reembolso pendiente de gestión manual');
  });

  it('muestra un mensaje de error si el pago no existe', async () => {
    // Arrange & Act
    renderDetailView('id-inexistente');

    // Assert
    expect(
      await screen.findByText(
        'No se pudo cargar el detalle de este pago.',
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
  });

  it('muestra el monto de la propina cuando el pago tiene una', async () => {
    // Arrange
    server.use(
      http.get('/api/backend/payments/:id', () =>
        HttpResponse.json(
          buildPayment({
            tip: {
              referenceId: 'tip-uuid-1',
              mode: 'PERCENTAGE',
              percentage: 10,
              amount: 15000,
              currencyCode: 'PYG',
              createdAt: '2026-06-17T14:00:00Z',
            },
          }),
        ),
      ),
    );

    // Act
    renderDetailView('f47ac10b-58cc-4372-a567-0e02b2c3d479');

    // Assert
    expect(await screen.findByText('Propina')).toBeInTheDocument();
    expect(screen.getByText('Propina agregada')).toBeInTheDocument();
  });

  // DEF-WEB-016: tras un reembolso parcial el backend admite reembolsos sucesivos (PARTIAL_REFUNDED),
  // pero la Web ocultaba el boton y, de mostrarlo, proponia el total y no el saldo.
  describe('reembolsos parciales sucesivos (DEF-WEB-016)', () => {
    function mockPartiallyRefunded(status: 'PARTIAL_REFUNDED' | 'REFUNDED') {
      server.use(
        http.get('/api/backend/payments/:id', () =>
          HttpResponse.json(
            buildPayment({
              status,
              totalAmount: 186612,
              refundDetails: { refundedAmount: 50000 } as never,
            }),
          ),
        ),
      );
    }

    it('CP-WEB-PAY-205 ofrece reembolsar un pago PARTIAL_REFUNDED con el saldo como monto por defecto', async () => {
      mockPartiallyRefunded('PARTIAL_REFUNDED');
      const user = userEvent.setup();
      renderDetailView('f47ac10b-58cc-4372-a567-0e02b2c3d479');

      await user.click(
        await screen.findByRole('button', { name: 'Reembolsar' }),
      );

      expect(await screen.findByLabelText('Monto a reembolsar')).toHaveValue(
        136612,
      );
    });

    it('CP-WEB-PAY-206 no ofrece reembolsar un pago ya REFUNDED', async () => {
      mockPartiallyRefunded('REFUNDED');
      renderDetailView('f47ac10b-58cc-4372-a567-0e02b2c3d479');

      await screen.findByText('Pago txn-uuid-abc', {}, { timeout: 3000 });
      expect(
        screen.queryByRole('button', { name: 'Reembolsar' }),
      ).not.toBeInTheDocument();
    });
  });
});
