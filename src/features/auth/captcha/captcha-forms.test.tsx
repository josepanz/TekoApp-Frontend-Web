/**
 * Suite: captcha en los formularios públicos de cuenta (login, registro y pedidos de correo).
 * Casos: CP-WEB-CAP-001..008 (ver test/qa/casos/CP-CAP.md)
 * Tipo: unitaria (componente)   Prioridad: P0
 * Precondiciones: MSW; widget de guardian reemplazado por `@/test/fake-captcha`.
 * Trazabilidad: AUTH-1 (captcha en las rutas públicas de cuenta)
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CaptchaConfig } from '@/core/captcha/types';
import { ENFORCE_CAPTCHA } from '@/test/captcha-config';
import { fakeCaptcha } from '@/test/fake-captcha';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor } from '@/test/render';
import { LoginForm } from '../components/login-form';
import { RegisterForm } from '../components/register-form';
import { RequestLinkForm } from '../components/request-link-form';
import { CaptchaProvider } from './captcha-context';

vi.mock(
  '@josepanz/guardian-captcha-widget/react',
  () => import('@/test/fake-captcha'),
);
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const REQUIRED = 'Completá la verificación de seguridad e intentá de nuevo';
const UNAVAILABLE =
  'La verificación de seguridad no está disponible; probá en unos minutos';

function renderWith(ui: ReactElement, config?: CaptchaConfig) {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      {config ? <CaptchaProvider config={config}>{ui}</CaptchaProvider> : ui}
    </QueryClientProvider>,
  );
}

function failure(status: number, errorCode: string) {
  return HttpResponse.json(
    { success: false, error: { code: status, message: 'crudo', errorCode } },
    { status },
  );
}

/** Registra el `X-Captcha-Token` de cada pedido y responde lo que devuelva `reply`. */
function capture(path: string, reply: () => Response) {
  const tokens: (string | null)[] = [];
  server.use(
    http.post(path, ({ request }) => {
      tokens.push(request.headers.get('x-captcha-token'));
      return reply();
    }),
  );
  return tokens;
}

async function submitLogin(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Email'), 'ana@tekoapp.com.py');
  await user.type(screen.getByLabelText('Contraseña'), 'mala');
  await user.click(screen.getByRole('button', { name: 'Ingresar' }));
}

describe('captcha en los formularios de cuenta', () => {
  beforeEach(() => {
    fakeCaptcha.resets = 0;
    fakeCaptcha.issuesTokens = true;
  });

  it('CP-WEB-CAP-001 apagado: no renderiza el widget ni envía la cabecera', async () => {
    // Arrange
    const user = userEvent.setup();
    const tokens = capture('/api/auth/login', () =>
      failure(401, 'INVALID_CREDENTIALS'),
    );
    renderWith(<LoginForm />, { mode: 'off' });

    // Act
    await submitLogin(user);

    // Assert
    await waitFor(() => expect(tokens).toEqual([null]));
    expect(screen.queryByTestId('fake-captcha')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('group', { name: 'Verificación de seguridad' }),
    ).not.toBeInTheDocument();
  });

  it('CP-WEB-CAP-002 login: envía el token y pide uno nuevo en cada intento', async () => {
    // Arrange
    const user = userEvent.setup();
    const tokens = capture('/api/auth/login', () =>
      failure(401, 'INVALID_CREDENTIALS'),
    );
    renderWith(<LoginForm />, ENFORCE_CAPTCHA);

    // Act
    await submitLogin(user);
    await waitFor(() => expect(fakeCaptcha.resets).toBe(1));
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    // Assert
    await waitFor(() =>
      expect(tokens).toEqual(['fake-captcha-login-1', 'fake-captcha-login-2']),
    );
  });

  it.each([
    [403, 'CAPTCHA_REQUIRED', REQUIRED],
    [503, 'CAPTCHA_UNAVAILABLE', UNAVAILABLE],
  ])(
    'CP-WEB-CAP-003 login: %s %s muestra el mensaje propio y reinicia el widget',
    async (status, code, message) => {
      // Arrange
      const user = userEvent.setup();
      capture('/api/auth/login', () => failure(status, code));
      renderWith(<LoginForm />, ENFORCE_CAPTCHA);

      // Act
      await submitLogin(user);

      // Assert
      expect(await screen.findByRole('alert')).toHaveTextContent(message);
      expect(screen.queryByText('crudo')).not.toBeInTheDocument();
      expect(fakeCaptcha.resets).toBe(1);
    },
  );

  it('CP-WEB-CAP-004 registro: envía el token `register` y traduce CAPTCHA_REQUIRED', async () => {
    // Arrange
    const user = userEvent.setup();
    const tokens = capture('/api/auth/register', () =>
      failure(403, 'CAPTCHA_REQUIRED'),
    );
    renderWith(<RegisterForm />, ENFORCE_CAPTCHA);
    await user.type(screen.getByLabelText('Nombre'), 'Ana');
    await user.type(screen.getByLabelText('Apellido'), 'García');
    await user.type(screen.getByLabelText('Email'), 'ana@tekoapp.com.py');
    await user.type(screen.getByLabelText('Teléfono'), '0981234567');
    await user.type(screen.getByLabelText('Contraseña'), 'Sup3rSecreto!');
    await user.type(
      screen.getByLabelText('Confirmar contraseña'),
      'Sup3rSecreto!',
    );
    await user.click(
      screen.getByRole('checkbox', {
        name: 'Acepto los términos y condiciones',
      }),
    );

    // Act
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(REQUIRED);
    expect(tokens).toEqual(['fake-captcha-register-1']);
    expect(fakeCaptcha.resets).toBe(1);
  });

  it.each([
    ['reset', 'send-password-reset', 'reset'],
    ['verification', 'send-verification', 'email'],
    ['set', 'send-create-password', 'email'],
  ] as const)(
    'CP-WEB-CAP-005 pedido de correo (%s): usa la acción que corresponde',
    async (kind, path, action) => {
      // Arrange
      const user = userEvent.setup();
      const tokens = capture(`/api/backend/auth/email/${path}`, () =>
        HttpResponse.json({ success: true, data: {} }, { status: 202 }),
      );
      renderWith(<RequestLinkForm kind={kind} />, ENFORCE_CAPTCHA);

      // Act
      await user.type(screen.getByLabelText('Email'), 'ana@tekoapp.com.py');
      await user.click(
        screen.getByRole('button', { name: 'Enviar enlace nuevo' }),
      );

      // Assert
      await screen.findByRole('status');
      expect(tokens).toEqual([`fake-captcha-${action}-1`]);
    },
  );

  it('CP-WEB-CAP-006 pedido de correo: 503 CAPTCHA_UNAVAILABLE se explica', async () => {
    // Arrange
    const user = userEvent.setup();
    capture('/api/backend/auth/email/send-password-reset', () =>
      failure(503, 'CAPTCHA_UNAVAILABLE'),
    );
    renderWith(<RequestLinkForm kind="reset" />, ENFORCE_CAPTCHA);

    // Act
    await user.type(screen.getByLabelText('Email'), 'ana@tekoapp.com.py');
    await user.click(
      screen.getByRole('button', { name: 'Enviar enlace nuevo' }),
    );

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(UNAVAILABLE);
    expect(fakeCaptcha.resets).toBe(1);
  });

  it('CP-WEB-CAP-007 sin token todavía envía sin cabecera y decide el backend', async () => {
    // Arrange
    fakeCaptcha.issuesTokens = false;
    const user = userEvent.setup();
    const tokens = capture('/api/auth/login', () =>
      failure(403, 'CAPTCHA_REQUIRED'),
    );
    renderWith(<LoginForm />, ENFORCE_CAPTCHA);

    // Act
    await submitLogin(user);

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(REQUIRED);
    expect(tokens).toEqual([null]);
  });

  it('CP-WEB-CAP-008 el widget recibe el idioma y queda en un grupo con nombre', () => {
    // Arrange & Act
    renderWith(<LoginForm />, ENFORCE_CAPTCHA);

    // Assert
    expect(
      screen.getByRole('group', { name: 'Verificación de seguridad' }),
    ).toContainElement(screen.getByTestId('fake-captcha'));
    expect(screen.getByTestId('fake-captcha')).toHaveTextContent(
      'login|auto|es',
    );
  });
});
