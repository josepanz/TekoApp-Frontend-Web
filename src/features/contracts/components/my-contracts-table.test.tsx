/**
 * Suite: Lista de contratos propios (cliente y profesional) (W3b-3).
 * Casos: CP-WEB-CTR-307..308 (ver test/qa/casos/CP-CTR.md)
 * Tipo: unitaria   Prioridad: P2
 * Precondiciones: msw con GET /contracts.
 * Trazabilidad: plan maestro §8a pantalla 3.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen } from '@/test/render';
import { MyContractsTable } from './my-contracts-table';

function renderTable(basePath = '/mis-contratos') {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <MyContractsTable basePath={basePath} />
    </QueryClientProvider>,
  );
}

describe('MyContractsTable', () => {
  it('lista los contratos con estado y enlace al detalle según el modo', async () => {
    server.use(
      http.get('/api/backend/contracts', () =>
        HttpResponse.json({
          data: [
            {
              referenceId: 'ctr-1',
              status: 'PENDING_CLIENT_SIGNATURE',
              serviceTitle: 'Arreglar canilla',
              createdAt: '2026-11-20T10:00:00.000Z',
              pdfAvailable: false,
            },
          ],
        }),
      ),
    );
    renderTable('/pro/contratos');

    const link = await screen.findByRole('link', { name: 'Arreglar canilla' });
    expect(link).toHaveAttribute('href', '/pro/contratos/ctr-1');
    expect(screen.getByText('Falta la firma del cliente')).toBeInTheDocument();
  });

  it('muestra el estado vacío y el de error', async () => {
    server.use(
      http.get('/api/backend/contracts', () => HttpResponse.json({ data: [] })),
    );
    const { unmount } = renderTable();
    expect(
      await screen.findByText('Todavía no tenés contratos'),
    ).toBeInTheDocument();
    unmount();

    server.use(
      http.get('/api/backend/contracts', () =>
        HttpResponse.json({ message: 'x' }, { status: 500 }),
      ),
    );
    renderTable();
    expect(
      await screen.findByText(/No se pudieron cargar tus contratos/),
    ).toBeInTheDocument();
  });
});
