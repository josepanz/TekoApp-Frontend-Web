/**
 * Suite: segundo paso del login (verificación en dos pasos).
 * Casos: CP-WEB-MFA-010..013 (ver test/qa/casos/CP-MFA.md)
 * Tipo: unitaria (componente)   Prioridad: P0
 * Precondiciones: MSW
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mfaError } from '@/test/msw/handlers/mfa';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen } from '@/test/render';
import { LoginForm } from './login-form';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const sent: unknown[] = [];
let answer: () => Response;

beforeEach(() => {
  push.mockClear();
  sent.length = 0;
  answer = () => HttpResponse.json({ login: true });
  server.use(
    http.post('/api/auth/login', () =>
      HttpResponse.json({ mfaRequired: true }),
    ),
    http.post('/api/auth/login/mfa', async ({ request }) => {
      sent.push(await request.json());
      return answer();
    }),
  );
});

async function reachSecondStep() {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <LoginForm />
    </QueryClientProvider>,
  );
  await user.type(screen.getByLabelText('Email'), 'ana@tekoapp.com.py');
  await user.type(screen.getByLabelText('Contraseña'), 'Sup3rSecreto!');
  await user.click(screen.getByRole('button', { name: 'Ingresar' }));
  await screen.findByRole('heading', { name: 'Verificación en dos pasos' });
  return user;
}

const verify = () => screen.getByRole('button', { name: 'Verificar' });

describe('LoginForm con verificación en dos pasos', () => {
  it('pide un código numérico y no navega hasta verificarlo', async () => {
    const user = await reachSecondStep();
    const input = screen.getByLabelText('Código');
    expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    expect(input).toHaveAttribute('inputmode', 'numeric');
    expect(push).not.toHaveBeenCalled();

    await user.type(input, '123456');
    await user.click(verify());

    await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(sent).toEqual([{ code: '123456' }]);
  });

  it('valida que sean 6 dígitos antes de enviar', async () => {
    const user = await reachSecondStep();

    await user.type(screen.getByLabelText('Código'), '12');
    await user.click(verify());

    expect(
      await screen.findByText('Ingresá los 6 dígitos'),
    ).toBeInTheDocument();
    expect(sent).toEqual([]);
  });

  it('permite entrar con un código de recuperación', async () => {
    const user = await reachSecondStep();

    await user.click(
      screen.getByRole('button', { name: 'Usar un código de recuperación' }),
    );
    await user.type(
      screen.getByLabelText('Código de recuperación'),
      'abcde-fgh23',
    );
    await user.click(verify());

    await vi.waitFor(() => expect(push).toHaveBeenCalled());
    expect(sent).toEqual([{ recoveryCode: 'abcde-fgh23' }]);
  });

  it.each([
    [401, 'MFA_INVALID_CODE', 'El código no es válido. Probá de nuevo.'],
    [
      503,
      'MFA_UNAVAILABLE',
      'La verificación en dos pasos no está disponible; probá en unos minutos.',
    ],
    [
      429,
      'ACCOUNT_TEMPORARILY_LOCKED',
      'Tu cuenta está bloqueada temporalmente por intentos fallidos. Intentá de nuevo más tarde.',
    ],
    [
      429,
      'THROTTLED',
      'Demasiados intentos. Esperá unos minutos y probá de nuevo.',
    ],
  ])('ante %i %s muestra el aviso arriba', async (status, code, message) => {
    answer = () => mfaError(status, code);
    const user = await reachSecondStep();

    await user.type(screen.getByLabelText('Código'), '000000');
    await user.click(verify());

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(push).not.toHaveBeenCalled();
  });

  it('con el desafío vencido vuelve a la contraseña, vacía y con aviso', async () => {
    answer = () => mfaError(401, 'MFA_CHALLENGE_EXPIRED');
    const user = await reachSecondStep();

    await user.type(screen.getByLabelText('Código'), '123456');
    await user.click(verify());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El paso de verificación venció. Ingresá tu contraseña otra vez.',
    );
    expect(screen.getByLabelText('Contraseña')).toHaveValue('');
    expect(screen.getByLabelText('Email')).toHaveValue('ana@tekoapp.com.py');
  });

  it('permite volver al inicio de sesión', async () => {
    const user = await reachSecondStep();

    await user.click(
      screen.getByRole('button', { name: 'Volver al inicio de sesión' }),
    );

    expect(
      screen.getByRole('button', { name: 'Ingresar' }),
    ).toBeInTheDocument();
  });
});
