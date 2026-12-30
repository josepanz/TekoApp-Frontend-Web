/**
 * Suite: pantalla "olvidé mi contraseña" (`/auth/forgot-password`).
 * Casos: CP-WEB-AUTH-148 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: MSW simula el BFF; sin backend real.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen } from '@/test/render';
import { ForgotPasswordView } from './forgot-password-view';

const ROUTE = '/api/backend/auth/email/send-password-reset';

async function submit(email: string) {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ForgotPasswordView />
    </QueryClientProvider>,
  );
  await user.type(screen.getByLabelText('Email'), email);
  await user.click(screen.getByRole('button', { name: 'Enviar enlace' }));
}

describe('ForgotPasswordView', () => {
  it('confirma con el 202, sin revelar si la cuenta existe', async () => {
    // Arrange
    let body: unknown;
    server.use(
      http.post(ROUTE, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { success: true, data: { accepted: true, message: 'ok' } },
          { status: 202 },
        );
      }),
    );

    // Act
    await submit('ana@tekoapp.com.py');

    // Assert
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Si el correo está registrado',
    );
    expect(body).toEqual({ email: 'ana@tekoapp.com.py' });
  });

  it('ante un error del servidor avisa y deja reintentar', async () => {
    // Arrange
    server.use(http.post(ROUTE, () => HttpResponse.json({}, { status: 502 })));

    // Act
    await submit('ana@tekoapp.com.py');

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo enviar el enlace',
    );
    expect(screen.getByRole('button', { name: 'Enviar enlace' })).toBeEnabled();
  });

  it('ofrece volver al inicio de sesión', () => {
    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <ForgotPasswordView />
      </QueryClientProvider>,
    );

    expect(
      screen.getByRole('link', { name: 'Ir a iniciar sesión' }),
    ).toHaveAttribute('href', '/login');
  });
});
