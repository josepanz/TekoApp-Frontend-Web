/**
 * Suite: pantalla "Dispositivos" (lista, confirmaciones y errores).
 * Casos: CP-WEB-SES-002..009 (ver test/qa/casos/CP-SES.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: MSW
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { SessionsList } from './sessions-list';

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

const routerPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: routerPush, refresh: vi.fn() }),
}));

const base = {
  createdAt: '2026-12-01T10:00:00.000Z',
  expiresAt: '2027-01-30T10:00:00.000Z',
};
const current = {
  ...base,
  id: 'ses-actual',
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
  ip: '203.0.113.7',
  lastUsedAt: new Date().toISOString(),
  current: true,
};
const other = {
  ...base,
  id: 'ses-otra',
  userAgent: null,
  ip: null,
  lastUsedAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
  current: false,
};

let sessions = [current, other];
const calls: string[] = [];

beforeEach(() => {
  vi.clearAllMocks();
  sessions = [current, other];
  calls.length = 0;
  server.use(
    http.get('/api/backend/auth/sessions', () =>
      HttpResponse.json({ success: true, data: sessions }),
    ),
    http.delete('/api/backend/auth/sessions/:id', ({ params }) => {
      calls.push(`delete:${String(params.id)}`);
      sessions = sessions.filter((s) => s.id !== params.id);
      return new HttpResponse(null, { status: 204 });
    }),
    http.post('/api/backend/auth/sessions/revoke-others', () => {
      calls.push('revoke-others');
      sessions = sessions.filter((s) => s.current);
      return HttpResponse.json({ success: true, data: { revoked: 1 } });
    }),
    http.post('/api/auth/logout', () => {
      calls.push('logout');
      return HttpResponse.json({ success: true });
    }),
  );
});

async function renderList() {
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <SessionsList />
    </QueryClientProvider>,
  );
  await screen.findByRole('list', { name: 'Sesiones activas' });
}

const rows = () => screen.getAllByRole('listitem');
const confirmIn = async (name: string) =>
  within(await screen.findByRole('alertdialog')).getByRole('button', { name });

describe('SessionsList', () => {
  it('muestra dispositivo, IP, última actividad y la marca del dispositivo actual', async () => {
    await renderList();

    const [first, second] = rows();
    expect(within(first).getByText('Chrome en Windows')).toBeInTheDocument();
    expect(within(first).getByText('IP: 203.0.113.7')).toBeInTheDocument();
    expect(within(first).getByText('Este dispositivo')).toBeInTheDocument();
    expect(within(first).getByText('ahora')).toBeInTheDocument();
    expect(
      within(second).getByText('Dispositivo desconocido'),
    ).toBeInTheDocument();
    expect(within(second).getByText('IP no disponible')).toBeInTheDocument();
    expect(within(second).getByText('hace 3 días')).toBeInTheDocument();
    expect(
      within(second).queryByText('Este dispositivo'),
    ).not.toBeInTheDocument();
  });

  it('cierra otra sesión solo después de confirmar', async () => {
    const user = userEvent.setup();
    await renderList();

    await user.click(
      screen.getByRole('button', {
        name: 'Cerrar la sesión de Dispositivo desconocido',
      }),
    );
    expect(calls).toEqual([]);
    await user.click(await confirmIn('Cerrar sesión'));

    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(calls).toEqual(['delete:ses-otra']);
    expect(toast.success).toHaveBeenCalled();
    expect(
      screen.queryByRole('button', { name: 'Cerrar las demás sesiones' }),
    ).not.toBeInTheDocument();
  });

  it('cancelar la confirmación no cierra nada', async () => {
    const user = userEvent.setup();
    await renderList();

    await user.click(
      screen.getByRole('button', { name: 'Cerrar las demás sesiones' }),
    );
    await user.click(await confirmIn('Cancelar'));

    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    expect(calls).toEqual([]);
  });

  it('cerrar la sesión actual usa el logout y va al login, sin DELETE', async () => {
    const user = userEvent.setup();
    await renderList();

    await user.click(
      screen.getByRole('button', {
        name: 'Cerrar la sesión de Chrome en Windows',
      }),
    );
    await user.click(await confirmIn('Cerrar sesión'));

    await waitFor(() => expect(routerPush).toHaveBeenCalledWith('/login'));
    expect(calls).toEqual(['logout']);
  });

  it('cierra las demás sesiones e informa cuántas', async () => {
    const user = userEvent.setup();
    await renderList();

    await user.click(
      screen.getByRole('button', { name: 'Cerrar las demás sesiones' }),
    );
    await user.click(await confirmIn('Cerrar las demás'));

    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(toast.success).toHaveBeenCalledWith(
      'Cerramos 1 sesión. Puede tardar unos minutos en hacerse efectivo.',
    );
  });

  it('con 409 CURRENT_SESSION_UNKNOWN pide volver a ingresar y permite hacerlo', async () => {
    server.use(
      http.post('/api/backend/auth/sessions/revoke-others', () =>
        HttpResponse.json(
          {
            success: false,
            error: {
              code: 409,
              message: 'No se puede determinar la sesión actual',
              error: 'Conflict',
              errorCode: 'CURRENT_SESSION_UNKNOWN',
            },
          },
          { status: 409 },
        ),
      ),
    );
    const user = userEvent.setup();
    await renderList();

    await user.click(
      screen.getByRole('button', { name: 'Cerrar las demás sesiones' }),
    );
    await user.click(await confirmIn('Cerrar las demás'));

    expect(
      await screen.findByText('No pudimos identificar este dispositivo'),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    await user.click(screen.getByRole('button', { name: 'Volver a ingresar' }));
    await waitFor(() => expect(routerPush).toHaveBeenCalledWith('/login'));
  });

  it('con 404 avisa que ya estaba cerrada y refresca la lista', async () => {
    server.use(
      http.delete('/api/backend/auth/sessions/:id', () => {
        sessions = [current];
        return HttpResponse.json({ message: 'no existe' }, { status: 404 });
      }),
    );
    const user = userEvent.setup();
    await renderList();

    await user.click(
      screen.getByRole('button', {
        name: 'Cerrar la sesión de Dispositivo desconocido',
      }),
    );
    await user.click(await confirmIn('Cerrar sesión'));

    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(toast.info).toHaveBeenCalledWith('Esa sesión ya estaba cerrada.');
  });

  it('si la carga falla muestra el error y permite reintentar', async () => {
    server.use(
      http.get(
        '/api/backend/auth/sessions',
        () => HttpResponse.json({ message: 'x' }, { status: 500 }),
        { once: true },
      ),
    );
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <SessionsList />
      </QueryClientProvider>,
    );

    await user.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(
      await screen.findByRole('list', { name: 'Sesiones activas' }),
    ).toBeInTheDocument();
  });
});
