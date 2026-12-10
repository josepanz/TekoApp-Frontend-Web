/**
 * Suite: home del cliente (servicio en curso, últimos servicios, vacío y error con reintento).
 * Casos: CP-WEB-UI-023..027 (UI-WEB-007)
 * Tipo: unitaria (componente)   Prioridad: P1
 * Precondiciones: MSW sobre GET services/my-services.
 * Trazabilidad: ui-review/web/REVIEW.md UI-WEB-007.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { buildService } from '@/test/msw/handlers/services';
import { ClientHomeServices, pickActiveService } from './client-home-services';

function renderHome() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ClientHomeServices />
    </QueryClientProvider>,
  );
}

const professional = buildService().professional;

describe('pickActiveService', () => {
  it('prefiere IN_PROGRESS sobre ACCEPTED y descarta PENDING', () => {
    const pending = buildService({
      referenceId: 'p',
      status: 'PENDING',
      createdAt: '2026-01-03T00:00:00.000Z',
    });
    const accepted = buildService({
      referenceId: 'a',
      status: 'ACCEPTED',
      createdAt: '2026-01-02T00:00:00.000Z',
    });
    const inProgress = buildService({
      referenceId: 'i',
      status: 'IN_PROGRESS',
      createdAt: '2026-01-01T00:00:00.000Z',
    });

    expect(
      pickActiveService([pending, accepted, inProgress])?.referenceId,
    ).toBe('i');
    expect(pickActiveService([pending, accepted])?.referenceId).toBe('a');
    expect(pickActiveService([pending])).toBeUndefined();
  });
});

describe('ClientHomeServices', () => {
  it('muestra la tarjeta del servicio en curso con su estado y profesional, y los últimos servicios', async () => {
    server.use(
      http.get('/api/backend/services/my-services', () =>
        HttpResponse.json([
          buildService({
            referenceId: 'svc-now',
            title: 'Cambio de tablero',
            status: 'IN_PROGRESS',
            professional,
            createdAt: '2026-02-01T00:00:00.000Z',
          }),
          buildService({
            referenceId: 'svc-old',
            title: 'Pintura de living',
            status: 'COMPLETED',
            createdAt: '2026-01-01T00:00:00.000Z',
          }),
        ]),
      ),
    );

    renderHome();

    expect(await screen.findByText('Tu servicio en curso')).toBeInTheDocument();
    expect(screen.getByText('Cambio de tablero')).toBeInTheDocument();
    expect(screen.getByText('Ver servicio').closest('a')).toHaveAttribute(
      'href',
      '/mis-servicios/svc-now',
    );
    expect(screen.getByText('Últimos servicios')).toBeInTheDocument();
    expect(screen.getByText('Pintura de living')).toBeInTheDocument();
  });

  it('sin servicios muestra un estado vacío', async () => {
    server.use(
      http.get('/api/backend/services/my-services', () =>
        HttpResponse.json([]),
      ),
    );

    renderHome();

    expect(
      await screen.findByText('Todavía no pediste ningún servicio'),
    ).toBeInTheDocument();
  });

  it('ante un error muestra EmptyState con reintento que vuelve a pedir los datos', async () => {
    const user = userEvent.setup();
    let calls = 0;
    server.use(
      http.get('/api/backend/services/my-services', () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json({ message: 'error' }, { status: 500 })
          : HttpResponse.json([
              buildService({ title: 'Servicio recuperado', status: 'PENDING' }),
            ]);
      }),
    );

    renderHome();
    await user.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Servicio recuperado')).toBeInTheDocument();
  });
});
