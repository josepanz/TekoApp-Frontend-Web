/**
 * Suite: listado de solicitudes de reembolso del staff con filtro de estado y fechas.
 * Casos: CP-WEB-PAY-502..503 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET /admin/refund-requests.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import {
  buildAdminRefundRequest,
  pageOfRequests,
} from '@/test/msw/handlers/refund-requests';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { fireEvent, render, screen, waitFor, within } from '@/test/render';
import { AdminRefundRequestsTable } from './admin-refund-requests-table';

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
});
