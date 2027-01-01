/**
 * Suite: paneles del dashboard admin (colas de revisión con contador y actividad reciente).
 * Casos: CP-WEB-UI-109 (UI-WEB-010)
 * Tipo: unitaria (componente + msw)   Prioridad: P2
 * Precondiciones: msw sobre los endpoints existentes de cada cola; permisos por prop.
 * Trazabilidad: ui-review/web/REVIEW.md UI-WEB-010.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { buildPayment } from '@/test/msw/handlers/payments';
import { buildService } from '@/test/msw/handlers/services';
import { OverviewPanels } from './overview-panels';

function renderPanels(permissions: string[]) {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <OverviewPanels permissions={permissions} />
    </QueryClientProvider>,
  );
}

const pagination = (total: number) => ({
  total,
  page: 1,
  pageSize: 1,
  totalPages: total,
});

function mockQueues() {
  server.use(
    http.get('/api/backend/admin/professional-documents', () =>
      HttpResponse.json({ data: [], pagination: pagination(7) }),
    ),
    http.get('/api/backend/admin/professional-portfolio', () =>
      HttpResponse.json({ data: [], pagination: pagination(3) }),
    ),
    http.get('/api/backend/admin/payments/refunds/pending-manual', () =>
      HttpResponse.json([{}, {}]),
    ),
    http.get('/api/backend/admin/disputes', () =>
      HttpResponse.json({ data: [], pagination: pagination(5) }),
    ),
    http.get('/api/backend/admin/payments', () =>
      HttpResponse.json([
        buildPayment({
          referenceId: 'pay-new',
          createdAt: '2026-06-20T10:00:00Z',
        }),
        buildPayment({
          referenceId: 'pay-old',
          createdAt: '2026-06-10T10:00:00Z',
        }),
      ]),
    ),
    http.get('/api/backend/services', () =>
      HttpResponse.json({
        data: [buildService({ title: 'Reparación de cañería' })],
        pagination: pagination(1),
      }),
    ),
  );
}

describe('OverviewPanels', () => {
  it('admin:all ve las 4 colas con su contador y enlaza a cada una', async () => {
    mockQueues();

    renderPanels(['admin:all']);

    expect(await screen.findByText('7')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Documentos por revisar/ }),
    ).toHaveAttribute('href', '/admin/professional-documents');
    expect(
      screen.getByRole('link', { name: /Disputas abiertas/ }),
    ).toHaveAttribute('href', '/admin/disputes');
  });

  it('solo muestra las colas de las secciones que el usuario puede ver', async () => {
    mockQueues();

    renderPanels(['disputes.adjudication:manage']);

    expect(
      await screen.findByRole('link', { name: /Disputas abiertas/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Documentos por revisar')).toBeNull();
    expect(screen.queryByText('Reembolsos manuales')).toBeNull();
    // Sin permiso de pagos tampoco hay "Últimos pagos".
    expect(screen.queryByText('Últimos pagos')).toBeNull();
  });

  it('lista la actividad reciente: pagos más nuevos primero y servicios', async () => {
    mockQueues();

    renderPanels(['admin:all']);

    expect(
      await screen.findByText('Reparación de cañería'),
    ).toBeInTheDocument();
    const paymentLinks = (await screen.findAllByRole('link')).filter((link) =>
      link.getAttribute('href')?.startsWith('/admin/payments/pay-'),
    );
    expect(paymentLinks.map((link) => link.getAttribute('href'))).toEqual([
      '/admin/payments/pay-new',
      '/admin/payments/pay-old',
    ]);
  });

  it('si una cola falla muestra "Sin datos" y el resto sigue funcionando', async () => {
    mockQueues();
    server.use(
      http.get('/api/backend/admin/disputes', () =>
        HttpResponse.json({ message: 'error' }, { status: 500 }),
      ),
    );

    renderPanels(['admin:all']);

    expect(await screen.findByText('Sin datos')).toBeInTheDocument();
    expect(await screen.findByText('7')).toBeInTheDocument();
  });
});
