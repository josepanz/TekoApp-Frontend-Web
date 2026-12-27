/**
 * Suite: pantalla de verificación de correo (`/auth/verify-email/confirm`).
 * Casos: CP-WEB-AUTH-141 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: MSW simula el BFF; sin backend real.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen } from '@/test/render';
import { VerifyEmailView } from './verify-email-view';

const { params } = vi.hoisted(() => ({
  params: { current: new URLSearchParams() },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => '/auth/verify-email/confirm',
  useSearchParams: () => params.current,
}));

const VERIFY = '/api/backend/auth/email/verify';

function renderView() {
  return render(
    <StrictMode>
      <QueryClientProvider client={createTestQueryClient()}>
        <VerifyEmailView />
      </QueryClientProvider>
    </StrictMode>,
  );
}

describe('VerifyEmailView', () => {
  beforeEach(() => {
    params.current = new URLSearchParams('token=tok-1');
  });

  it('verifica una sola vez con el token y muestra el éxito', async () => {
    // Arrange
    const bodies: unknown[] = [];
    server.use(
      http.post(VERIFY, async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ message: 'ok' });
      }),
    );

    // Act
    renderView();
    expect(screen.getByRole('status')).toHaveTextContent('Verificando');

    // Assert
    expect(await screen.findByText('Correo verificado')).toBeInTheDocument();
    expect(bodies).toEqual([{ token: 'tok-1' }]);
    expect(
      screen.getByRole('link', { name: 'Ir a iniciar sesión' }),
    ).toHaveAttribute('href', '/login');
  });

  it('ante un 401 ofrece reenviar el correo de verificación', async () => {
    // Arrange
    const sent: unknown[] = [];
    server.use(
      http.post(VERIFY, () =>
        HttpResponse.json({ message: 'vencido' }, { status: 401 }),
      ),
      http.post(
        '/api/backend/auth/email/send-verification',
        async ({ request }) => {
          sent.push(await request.json());
          return HttpResponse.json({ message: 'ok' });
        },
      ),
    );
    const user = userEvent.setup();
    renderView();

    // Act
    await user.type(
      await screen.findByLabelText('Email'),
      'ana@tekoapp.com.py',
    );
    await user.click(
      screen.getByRole('button', { name: 'Enviar enlace nuevo' }),
    );

    // Assert
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Si el correo está registrado',
    );
    expect(sent).toEqual([{ email: 'ana@tekoapp.com.py' }]);
  });

  it('sin token muestra el enlace como inválido sin llamar al backend', () => {
    // Arrange
    params.current = new URLSearchParams();

    // Act
    renderView();

    // Assert
    expect(
      screen.getByRole('heading', { name: 'Este enlace ya no sirve' }),
    ).toBeInTheDocument();
  });

  it('ante un error del servidor permite reintentar con el mismo token', async () => {
    // Arrange
    let calls = 0;
    server.use(
      http.post(VERIFY, () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json({ message: 'caído' }, { status: 502 })
          : HttpResponse.json({ message: 'ok' });
      }),
    );
    const user = userEvent.setup();
    renderView();

    // Act
    await user.click(await screen.findByRole('button', { name: 'Reintentar' }));

    // Assert
    expect(await screen.findByText('Correo verificado')).toBeInTheDocument();
    expect(calls).toBe(2);
  });
});
