/**
 * Suite: listado de solicitudes de reembolso del staff con filtro de estado y fechas.
 * Casos: CP-WEB-PAY-502..503, CP-WEB-PAL-013 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET /admin/refund-requests.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildAdminRefundRequest,
  pageOfRequests,
} from '@/test/msw/handlers/refund-requests';
import { server } from '@/test/msw/server';
import { currentUrl, setUrl } from '@/test/navigation';
import { createTestQueryClient } from '@/test/query-client';
import { fireEvent, render, screen, waitFor, within } from '@/test/render';
import { AdminRefundRequestsTable } from './admin-refund-requests-table';

vi.mock('next/navigation', () => import('@/test/navigation'));

beforeEach(() => setUrl('/admin/refund-requests'));

function captureRequests() {
  const urls: URL[] = [];
  server.use(
    http.get('/api/backend/admin/refund-requests', ({ request }) => {
      urls.push(new URL(request.url));
      return HttpResponse.json(pageOfRequests([]));
    }),
  );
  return urls;
}

function renderTable() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <AdminRefundRequestsTable />
    </QueryClientProvider>,
  );
}

describe('AdminRefundRequestsTable', () => {
  it('CP-WEB-PAY-502: lista solicitante, monto y estado, con enlace al detalle', async () => {
    server.use(
      http.get('/api/backend/admin/refund-requests', () =>
        HttpResponse.json(
          pageOfRequests([
            buildAdminRefundRequest({ amount: 20000 }),
            buildAdminRefundRequest({
              referenceId: 'rr-2',
              status: 'REJECTED',
            }),
          ]),
        ),
      ),
    );
    renderTable();

    const row = (await screen.findAllByText('Ana Gómez'))[0].closest('tr')!;
    expect(row).toHaveTextContent(/Gs\.?\s?20\.000/);
    expect(row).toHaveTextContent('Pendiente');
    expect(within(row).getByRole('link', { name: /Ver/ })).toHaveAttribute(
      'href',
      '/admin/refund-requests/rr-1',
    );
    expect(screen.getByText('Todo lo reembolsable')).toBeInTheDocument();
  });

  it('CP-WEB-PAY-503: filtra por estado y por rango de fechas', async () => {
    const user = userEvent.setup();
    const urls: URL[] = [];
    server.use(
      http.get('/api/backend/admin/refund-requests', ({ request }) => {
        urls.push(new URL(request.url));
        return HttpResponse.json(pageOfRequests([]));
      }),
    );
    renderTable();
    await screen.findByText('No hay solicitudes de reembolso');

    await user.click(screen.getByRole('combobox', { name: 'Estado' }));
    await user.click(await screen.findByRole('option', { name: 'Pendiente' }));
    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '2026-12-01' },
    });
    fireEvent.change(screen.getByLabelText('Hasta'), {
      target: { value: '2026-12-31' },
    });

    await waitFor(() => {
      const params = urls.at(-1)!.searchParams;
      expect(params.get('status')).toBe('PENDING');
      expect(params.get('startDate')).toBe('2026-12-01');
      expect(params.get('endDate')).toBe('2026-12-31');
      expect(params.get('page')).toBe('1');
    });
  });

  it('no consulta con un rango invertido y lo avisa', async () => {
    let calls = 0;
    server.use(
      http.get('/api/backend/admin/refund-requests', () => {
        calls += 1;
        return HttpResponse.json(pageOfRequests([]));
      }),
    );
    renderTable();
    await screen.findByText('No hay solicitudes de reembolso');

    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '2026-12-10' },
    });
    await waitFor(() => expect(calls).toBe(2));
    fireEvent.change(screen.getByLabelText('Hasta'), {
      target: { value: '2026-12-01' },
    });

    expect(
      await screen.findByText(
        'La fecha final no puede ser anterior a la inicial',
      ),
    ).toBeInTheDocument();
    expect(calls).toBe(2);
  });

  it('CP-WEB-PAL-013: toma el estado de la URL y la sigue al cambiar el filtro', async () => {
    const user = userEvent.setup();
    const urls = captureRequests();
    setUrl('/admin/refund-requests?status=PENDING');
    renderTable();
    await screen.findByText('No hay solicitudes de reembolso');
    expect(urls[0].searchParams.get('status')).toBe('PENDING');
    const select = screen.getByRole('combobox', { name: 'Estado' });
    expect(select).toHaveTextContent('Pendiente');

    await user.click(select);
    await user.click(await screen.findByRole('option', { name: 'Rechazada' }));
    expect(currentUrl()).toBe('/admin/refund-requests?status=REJECTED');

    await user.click(select);
    await user.click(await screen.findByRole('option', { name: /Todos/ }));
    expect(currentUrl()).toBe('/admin/refund-requests');
  });

  it('CP-WEB-PAL-013: ignora un estado desconocido en la URL', async () => {
    const urls = captureRequests();
    setUrl('/admin/refund-requests?status=pendiente');
    renderTable();
    await screen.findByText('No hay solicitudes de reembolso');

    expect(urls[0].searchParams.has('status')).toBe(false);
  });
});
