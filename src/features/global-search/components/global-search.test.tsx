import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PERMISSIONS } from '@/core/auth/permissions';
import { buildProfessional } from '@/test/msw/handlers/professionals';
import { buildUser } from '@/test/msw/handlers/users';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { recentKey } from '../recent';
import { GlobalSearch } from './global-search';

const mockPush = vi.fn();
const mockRefresh = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
  usePathname: () => '/admin',
}));
const mockSetTheme = vi.fn();
vi.mock('next-themes', () => ({
  useTheme: () => ({ resolvedTheme: 'light', setTheme: mockSetTheme }),
}));
const mockSetLocale = vi.fn(async (locale: string) => void locale);
vi.mock('@/i18n/set-locale-action', () => ({
  setLocale: (locale: string) => mockSetLocale(locale),
}));

const ADMIN = [PERMISSIONS.ADMIN.ALL];
let requests: string[] = [];

function page(data: unknown[]) {
  return HttpResponse.json({
    data,
    pagination: {
      total: data.length,
      page: 1,
      pageSize: 5,
      totalPages: 1,
    },
  });
}

async function openPalette(permissions: readonly string[] = ADMIN) {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <GlobalSearch permissions={permissions} userKey="user-1" />
    </QueryClientProvider>,
  );
  await user.click(screen.getByRole('button', { name: 'Búsqueda global' }));
  const input = await screen.findByRole('combobox');
  return { user, input };
}

const group = (name: string) => screen.getByRole('group', { name });
const queryGroup = (name: string) => screen.queryByRole('group', { name });
const activeText = (input: HTMLElement) =>
  document.getElementById(input.getAttribute('aria-activedescendant') ?? '')
    ?.textContent;

beforeEach(() => {
  localStorage.clear();
  requests = [];
  mockPush.mockClear();
  mockSetTheme.mockClear();
  mockSetLocale.mockClear();
  server.use(
    http.get('/api/backend/auth/scope', () =>
      HttpResponse.json({ permissions: [], roles: [] }),
    ),
    http.get('/api/backend/professionals/me', () =>
      HttpResponse.json({ message: 'No es profesional' }, { status: 404 }),
    ),
    http.get('/api/backend/admin/users', ({ request }) => {
      const name = new URL(request.url).searchParams.get('name') ?? '';
      requests.push(`users:${name}`);
      return page(
        name === 'ana'
          ? [buildUser({ referenceId: 'user-ana', firstName: 'Ana' })]
          : [],
      );
    }),
    http.get('/api/backend/professionals', ({ request }) => {
      const search = new URL(request.url).searchParams.get('search') ?? '';
      requests.push(`professionals:${search}`);
      return page(
        search === 'ana'
          ? [
              buildProfessional({
                referenceId: 'prof-ana',
                user: {
                  referenceId: 'u99-ana',
                  email: 'ana.prof@example.com',
                  firstName: 'Ana',
                  lastName: 'Profesional',
                  phoneNumber: '+595991112233',
                },
              }),
            ]
          : [],
      );
    }),
  );
});

describe('GlobalSearch: apertura y teclado', () => {
  it('abre con Ctrl+K y deja el foco en el combobox', async () => {
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <GlobalSearch permissions={ADMIN} />
      </QueryClientProvider>,
    );

    await user.keyboard('{Control>}k{/Control}');

    await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
  });

  it('se recorre con las flechas y ejecuta con Enter', async () => {
    const { user, input } = await openPalette();
    expect(activeText(input)).toContain('Resumen');

    await user.keyboard('{ArrowDown}');
    expect(activeText(input)).toContain('Usuarios');
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(activeText(input)).toContain('Cerrar sesión');
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    expect(mockPush).toHaveBeenCalledWith('/admin/users');
  });

  it('cierra con Esc y devuelve el foco al botón', async () => {
    const { user } = await openPalette();

    await user.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByRole('combobox')).not.toBeInTheDocument(),
    );
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Búsqueda global' }),
      ).toHaveFocus(),
    );
  });
});

describe('GlobalSearch: pantallas y permisos', () => {
  it('busca pantallas por sinónimo', async () => {
    const { user, input } = await openPalette();

    await user.type(input, 'servicio');

    const screens = group('Pantallas');
    expect(
      within(screens).getByRole('option', { name: /^Servicios/ }),
    ).toBeInTheDocument();
    expect(
      within(screens).getByRole('option', { name: /^Categorías/ }),
    ).toBeInTheDocument();
  });

  it('muestra solo las secciones y acciones que los permisos habilitan', async () => {
    await openPalette([PERMISSIONS.PAYMENTS.REFUND_DECIDE]);

    const screens = group('Pantallas');
    const actions = group('Acciones');

    expect(
      within(screens).getByRole('option', { name: /Solicitudes de reembolso/ }),
    ).toBeInTheDocument();
    expect(
      within(screens).queryByRole('option', { name: /^Usuarios/ }),
    ).not.toBeInTheDocument();
    expect(
      within(screens).queryByRole('option', { name: /Reembolsos manuales/ }),
    ).not.toBeInTheDocument();
    expect(
      within(actions).getByRole('option', {
        name: 'Revisar solicitudes de reembolso',
      }),
    ).toBeInTheDocument();
    expect(
      within(actions).queryByRole('option', { name: 'Crear categoría' }),
    ).not.toBeInTheDocument();
  });

  it('no consulta personas que el usuario no puede abrir', async () => {
    const { user, input } = await openPalette([PERMISSIONS.USER.READ]);

    await user.type(input, 'ana');

    expect(await screen.findByText(/ana\.gonzalez@/)).toBeInTheDocument();
    expect(requests).toEqual(['users:ana']);
    expect(queryGroup('Profesionales')).not.toBeInTheDocument();
  });
});

describe('GlobalSearch: acciones', () => {
  it('cambia el tema y el idioma', async () => {
    const { user, input } = await openPalette();
    await user.type(input, 'tema oscuro');
    await user.keyboard('{Enter}');
    expect(mockSetTheme).toHaveBeenCalledWith('dark');

    await user.click(screen.getByRole('button', { name: 'Búsqueda global' }));
    await user.type(await screen.findByRole('combobox'), 'idioma');
    await user.keyboard('{Enter}');

    expect(mockSetLocale).toHaveBeenCalledWith('en');
    await waitFor(() => expect(mockRefresh).toHaveBeenCalled());
  });

  it('cierra la sesión', async () => {
    const logout = vi.fn();
    server.use(
      http.post('/api/auth/logout', () => {
        logout();
        return HttpResponse.json({});
      }),
    );
    const { user, input } = await openPalette();

    await user.type(input, 'cerrar sesion');
    await user.keyboard('{Enter}');

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/login'));
    expect(logout).toHaveBeenCalled();
  });

  it.each([
    ['Crear promoción', '/admin/promotions?create=1'],
    ['Crear rol', '/admin/roles-permission?create=1'],
    ['Crear notificación', '/admin/notifications?create=1'],
    [
      'Revisar solicitudes de reembolso',
      '/admin/refund-requests?status=PENDING',
    ],
  ])('«%s» navega a %s', async (name, href) => {
    const { user } = await openPalette();

    await user.click(within(group('Acciones')).getByRole('option', { name }));

    expect(mockPush).toHaveBeenCalledWith(href);
  });

  it('ofrece las altas en pantalla según la sección permitida', async () => {
    await openPalette([PERMISSIONS.ROLE.READ]);
    const actions = within(group('Acciones'));

    expect(
      actions.getByRole('option', { name: 'Crear rol' }),
    ).toBeInTheDocument();
    for (const name of ['Crear promoción', 'Crear notificación']) {
      expect(actions.queryByRole('option', { name })).not.toBeInTheDocument();
    }
  });

  it('abre el formulario de alta de categoría', async () => {
    const { user, input } = await openPalette();

    await user.type(input, 'crear categoria');
    await user.keyboard('{Enter}');

    const dialog = await screen.findByRole('dialog', {
      name: 'Nueva categoría',
    });
    // La paleta se cerró (su combobox de búsqueda ya no está); el diálogo tiene sus propios
    // selectores (p. ej. la categoría padre), así que no alcanza con buscar cualquier combobox.
    expect(input).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  });
});

describe('GlobalSearch: datos', () => {
  it('pide un mínimo de 2 caracteres', async () => {
    const { user, input } = await openPalette();

    await user.type(input, 'a');

    expect(
      screen.getByText('Escribí al menos 2 caracteres para buscar personas.'),
    ).toBeInTheDocument();
    expect(queryGroup('Usuarios')).not.toBeInTheDocument();
  });

  it('agrupa usuarios y profesionales con una sola consulta tras el debounce', async () => {
    const { user, input } = await openPalette();

    await user.type(input, 'ana');

    expect(await screen.findByText('Ana González')).toBeInTheDocument();
    expect(await screen.findByText('Ana Profesional')).toBeInTheDocument();
    expect(requests.sort()).toEqual(['professionals:ana', 'users:ana']);
  });

  it('navega al detalle y no guarda datos personales en recientes', async () => {
    const { user, input } = await openPalette();
    await user.type(input, 'ana');

    await user.click(await screen.findByText('Ana González'));

    expect(mockPush).toHaveBeenCalledWith('/admin/users/user-ana');
    expect(localStorage.getItem(recentKey('user-1'))).toBeNull();
  });

  it('informa el error de un grupo sin ocultar el otro', async () => {
    server.use(
      http.get('/api/backend/admin/users', () =>
        HttpResponse.json({ message: 'Sin permiso' }, { status: 403 }),
      ),
    );
    const { user, input } = await openPalette();

    await user.type(input, 'ana');

    expect(await screen.findByText('Ana Profesional')).toBeInTheDocument();
    expect(
      await within(group('Usuarios')).findByText(
        'No se pudo completar esta búsqueda.',
      ),
    ).toBeInTheDocument();
  });

  it('muestra el vacío por grupo y el vacío general', async () => {
    const { user, input } = await openPalette();

    await user.type(input, 'zzzz');

    expect(
      await within(group('Usuarios')).findByText('Sin coincidencias.'),
    ).toBeInTheDocument();
    expect(queryGroup('Pantallas')).not.toBeInTheDocument();
  });
});

describe('GlobalSearch: recientes', () => {
  it('lista primero lo último usado y omite lo que ya no se puede ver', async () => {
    localStorage.setItem(
      recentKey('user-1'),
      JSON.stringify(['action:theme', 'screen:/admin/audit-log']),
    );

    await openPalette([PERMISSIONS.DASHBOARD]);

    const recent = group('Recientes');
    expect(within(recent).getAllByRole('option')).toHaveLength(1);
    expect(
      within(recent).getByRole('option', { name: 'Cambiar a tema oscuro' }),
    ).toBeInTheDocument();
  });
});
