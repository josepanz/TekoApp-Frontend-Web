/**
 * Suite: Hub del servicio del cliente `/mis-servicios/[id]` (W3b-2).
 * Casos: CP-WEB-BUD-316..318 y 326 (ver test/qa/casos/CP-BUD.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET services/:id, GET services/:id/requests y budget-options.
 * Trazabilidad: plan maestro §8a pantalla 2.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen } from '@/test/render';
import { ClientServiceView } from './client-service-view';

const service = {
  referenceId: 'svc-1',
  title: 'Arreglar canilla',
  description: 'Pierde agua',
  address: 'Av. España 1234',
  status: 'PENDING',
  finalAmount: null,
  totalAmount: null,
  professional: null,
};

function renderView() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ClientServiceView id="svc-1" />
    </QueryClientProvider>,
  );
}

describe('ClientServiceView', () => {
  it('muestra el servicio y el estado vacío cuando no hay ofertas', async () => {
    server.use(
      http.get('/api/backend/services/svc-1', () => HttpResponse.json(service)),
      http.get('/api/backend/services/svc-1/requests', () =>
        HttpResponse.json({ data: [] }),
      ),
    );
    renderView();

    expect(await screen.findByText('Arreglar canilla')).toBeInTheDocument();
    expect(
      await screen.findByText('Todavía no recibiste ofertas'),
    ).toBeInTheDocument();
  });

  it('lista cada oferta con su comparador y el enlace al perfil del profesional', async () => {
    server.use(
      http.get('/api/backend/services/svc-1', () => HttpResponse.json(service)),
      http.get('/api/backend/services/svc-1/requests', () =>
        HttpResponse.json({
          data: [
            {
              referenceId: 'req-1',
              status: 'PENDING',
              proposedPrice: 80000,
              professional: { referenceId: 'pro-1', averageRating: 4.5 },
            },
          ],
        }),
      ),
      http.get(
        '/api/backend/services/svc-1/requests/req-1/budget-options',
        () =>
          HttpResponse.json({
            data: [
              {
                referenceId: 'opt-1',
                label: 'Básico',
                totalPrice: 100000,
                isSelected: false,
                lineItems: [],
              },
            ],
          }),
      ),
    );
    renderView();

    expect(await screen.findByText('Oferta de un profesional')).toBeVisible();
    expect(screen.getByText(/Precio propuesto: Gs\.?\s?80\.000/)).toBeVisible();
    expect(
      await screen.findByTestId('compare-option-Básico'),
    ).toHaveTextContent(/Gs\.?\s?100\.000/);
    expect(
      screen.getByRole('link', { name: /Ver perfil del profesional · 4\.5/ }),
    ).toHaveAttribute('href', '/profesionales/pro-1');
  });

  it('muestra un error con reintento si el servicio no carga', async () => {
    server.use(
      http.get('/api/backend/services/svc-1', () =>
        HttpResponse.json({ message: 'no' }, { status: 403 }),
      ),
    );
    renderView();

    expect(
      await screen.findByText('No se pudo cargar el servicio.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reintentar' }),
    ).toBeInTheDocument();
  });

  it('con el servicio aceptado avisa que el precio quedó fijado y muestra los adicionales', async () => {
    // Arrange
    server.use(
      http.get('/api/backend/services/svc-1', () =>
        HttpResponse.json({
          ...service,
          status: 'ACCEPTED',
          totalAmount: 100000,
        }),
      ),
      http.get('/api/backend/services/svc-1/requests', () =>
        HttpResponse.json({ data: [] }),
      ),
      http.get('/api/backend/services/svc-1/additional-budgets', () =>
        HttpResponse.json({
          data: [
            {
              referenceId: 'add-1',
              label: 'Trabajo encontrado',
              totalPrice: 30000,
              minTotalPrice: 30000,
              maxTotalPrice: 30000,
              isSelected: false,
              kind: 'ADDITIONAL',
              additionalStatus: 'PENDING',
              lineItems: [],
            },
          ],
        }),
      ),
    );

    // Act
    renderView();

    // Assert
    expect(
      await screen.findByText(/El precio quedó fijado al aceptar/),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Presupuestos adicionales' }),
    ).toBeInTheDocument();
  });
});
