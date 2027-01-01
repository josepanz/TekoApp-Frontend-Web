/**
 * Casos: CP-WEB-AUTH-005, 149, 150 (CP-AUTH.md) y CP-WEB-ENUM-004 (CP-ENUM.md). Tipo: unitaria (componente) P0.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient } from '@/test/query-client';
import { LoginForm } from './login-form';

const mockPush = vi.fn();
const mockRefresh = vi.fn();

let mockSearch = '';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

function renderLoginForm() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <LoginForm />
    </QueryClientProvider>,
  );
}

describe('LoginForm', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockRefresh.mockClear();
    mockSearch = '';
  });

  it('muestra errores de validación si se envía el formulario vacío', async () => {
    // Arrange
    const user = userEvent.setup();
    renderLoginForm();

    // Act
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    // Assert
    expect(
      await screen.findByText('El email es obligatorio'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('La contraseña es obligatoria'),
    ).toBeInTheDocument();
  });

  it('redirige al dashboard cuando el login es exitoso', async () => {
    // Arrange
    const user = userEvent.setup();
    renderLoginForm();

    // Act
    await user.type(screen.getByLabelText('Email'), 'ana@tekoapp.com.py');
    await user.type(screen.getByLabelText('Contraseña'), 'Sup3rSecreto!');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    // Assert
    await vi.waitFor(() => expect(mockPush).toHaveBeenCalledWith('/'));
    expect(mockRefresh).toHaveBeenCalled();
  });

  // CP-WEB-ENUM-004
  it('ante credenciales inválidas avisa de los correos para confirmar la cuenta o crear la contraseña', async () => {
    // Arrange
    const user = userEvent.setup();
    renderLoginForm();

    // Act
    await user.type(screen.getByLabelText('Email'), 'fail@tekoapp.com.py');
    await user.type(screen.getByLabelText('Contraseña'), 'loQueSea');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Credenciales inválidas. Si recién te registraste, confirmá tu correo: te reenviamos el enlace. Si tu cuenta todavía no tiene contraseña, te enviamos uno para crearla.',
    );
    expect(mockPush).not.toHaveBeenCalled();
  });

  // CP-WEB-AUTH-005 (regresion bug W1): 200 con login:false no debe redirigir como exito.
  it('no redirige y muestra error ante 200 con login:false', async () => {
    server.use(
      http.post('/api/auth/login', () =>
        HttpResponse.json({ success: true, data: { login: false } }),
      ),
    );
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText('Email'), 'legacy@tekoapp.com.py');
    await user.type(screen.getByLabelText('Contraseña'), 'loQueSea');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(
      await screen.findByText('No se pudo iniciar sesión'),
    ).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });

  // CP-WEB-AUTH-149
  it('enlaza a "olvidé mi contraseña"', () => {
    renderLoginForm();

    expect(
      screen.getByRole('link', { name: '¿Olvidaste tu contraseña?' }),
    ).toHaveAttribute('href', '/auth/forgot-password');
  });

  // CP-WEB-AUTH-150: un 401 que no es INVALID_CREDENTIALS llega tras la contraseña correcta.
  it('no agrega el aviso de contraseña a una cuenta bloqueada', async () => {
    server.use(
      http.post('/api/auth/login', () =>
        HttpResponse.json(
          {
            success: false,
            error: { code: 401, message: 'x', errorCode: 'USER_BLOCKED' },
          },
          { status: 401 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText('Email'), 'b@tekoapp.com.py');
    await user.type(screen.getByLabelText('Contraseña'), 'Sup3rSecreto!');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(
      await screen.findByText('Email o contraseña incorrectos.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/confirmá tu correo/)).not.toBeInTheDocument();
  });

  // CP-WEB-AUTH-130 (DEF-WEB-023): el 429 de bloqueo temporal dice cuánto esperar.
  describe('bloqueo temporal (429 ACCOUNT_TEMPORARILY_LOCKED)', () => {
    async function submitLocked(retryAfter?: number) {
      server.use(
        http.post('/api/auth/login', () =>
          HttpResponse.json(
            {
              success: false,
              error: {
                code: 429,
                message:
                  'Acceso bloqueado temporalmente por intentos fallidos.',
                errorCode: 'ACCOUNT_TEMPORARILY_LOCKED',
                retryAfter,
              },
            },
            { status: 429 },
          ),
        ),
      );
      const user = userEvent.setup();
      renderLoginForm();
      await user.type(screen.getByLabelText('Email'), 'u@tekoapp.com.py');
      await user.type(screen.getByLabelText('Contraseña'), 'loQueSea');
      await user.click(screen.getByRole('button', { name: 'Ingresar' }));
    }

    it('informa los minutos de espera (redondeo hacia arriba)', async () => {
      await submitLocked(299);
      expect(
        await screen.findByText(/bloqueada temporalmente.*en 5 minutos/),
      ).toBeInTheDocument();
      expect(mockPush).not.toHaveBeenCalled();
    });

    it('usa segundos cuando falta menos de un minuto', async () => {
      await submitLocked(45);
      expect(await screen.findByText(/en 45 segundos/)).toBeInTheDocument();
    });

    it('sin retryAfter muestra el aviso de bloqueo sin tiempo', async () => {
      await submitLocked();
      expect(
        await screen.findByText(/bloqueada temporalmente.*más tarde/),
      ).toBeInTheDocument();
    });
  });

  // Aterrizaje por rol (CP-WEB-AUTH-121..125): `from` manda; si no, rol del usuario.
  describe('aterrizaje por rol', () => {
    async function loginAs(options: {
      permissions: string[];
      professional?: boolean;
      search?: string;
    }) {
      mockSearch = options.search ?? '';
      server.use(
        http.get('/api/backend/auth/scope', () =>
          HttpResponse.json({
            permissions: options.permissions.map((name) => ({ name })),
            roles: [],
          }),
        ),
        http.get('/api/backend/professionals/me', () =>
          options.professional
            ? HttpResponse.json({ id: 5 })
            : HttpResponse.json({ message: 'no' }, { status: 404 }),
        ),
      );
      const user = userEvent.setup();
      renderLoginForm();
      await user.type(screen.getByLabelText('Email'), 'u@tekoapp.com.py');
      await user.type(screen.getByLabelText('Contraseña'), 'Sup3rSecreto!');
      await user.click(screen.getByRole('button', { name: 'Ingresar' }));
    }

    it('CP-WEB-AUTH-121 admin va a /admin', async () => {
      await loginAs({ permissions: ['admin:all'] });
      await vi.waitFor(() => expect(mockPush).toHaveBeenCalledWith('/admin'));
    });

    it('CP-WEB-AUTH-122 compliance va a su primera seccion permitida', async () => {
      await loginAs({
        permissions: ['legal.config:manage', 'legal.consent-audit:read'],
      });
      await vi.waitFor(() =>
        expect(mockPush).toHaveBeenCalledWith('/admin/legal/document-versions'),
      );
    });

    it('CP-WEB-AUTH-123 profesional va a /pro', async () => {
      await loginAs({ permissions: [], professional: true });
      await vi.waitFor(() => expect(mockPush).toHaveBeenCalledWith('/pro'));
    });

    it('CP-WEB-AUTH-124 cliente va a /', async () => {
      await loginAs({ permissions: [] });
      await vi.waitFor(() => expect(mockPush).toHaveBeenCalledWith('/'));
    });

    it('CP-WEB-AUTH-125 el from tiene prioridad sobre el rol', async () => {
      await loginAs({
        permissions: ['admin:all'],
        search: 'from=%2Fadmin%2Fusers',
      });
      await vi.waitFor(() =>
        expect(mockPush).toHaveBeenCalledWith('/admin/users'),
      );
    });
  });
});
