/**
 * Suite: pantallas de nueva contraseña desde un link (`/auth/reset-password` y `/auth/set-password`).
 * Casos: CP-WEB-AUTH-142, CP-WEB-AUTH-143 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: MSW simula el BFF; sin backend real.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen } from '@/test/render';
import { LinkPasswordView } from './link-password-view';

const { params } = vi.hoisted(() => ({
  params: { current: new URLSearchParams() },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => '/auth/reset-password',
  useSearchParams: () => params.current,
}));

function renderView(kind: 'reset' | 'set') {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <LinkPasswordView kind={kind} />
    </QueryClientProvider>,
  );
}

async function fill(password: string, confirm = password) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Nueva contraseña'), password);
  await user.type(screen.getByLabelText('Confirmar contraseña'), confirm);
  await user.click(screen.getByRole('button', { name: 'Guardar contraseña' }));
  return user;
}

describe.each([
  {
    kind: 'reset' as const,
    route: '/api/auth/reset-password',
    resend: '/api/backend/auth/email/send-password-reset',
  },
  {
    kind: 'set' as const,
    route: '/api/auth/set-password',
    resend: '/api/backend/auth/email/send-create-password',
  },
])('LinkPasswordView ($kind)', ({ kind, route, resend }) => {
  beforeEach(() => {
    params.current = new URLSearchParams('token=tok-1');
  });

  it('valida como el registro: mínimo 8 caracteres y confirmación igual', async () => {
    // Arrange
    renderView(kind);

    // Act
    await fill('corta', 'otra');

    // Assert
    expect(
      await screen.findByText('La contraseña debe tener al menos 8 caracteres'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Las contraseñas no coinciden'),
    ).toBeInTheDocument();
  });

  it('envía token y contraseña, sin correo, y muestra el éxito', async () => {
    // Arrange
    let body: unknown;
    server.use(
      http.post(route, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ success: true, message: 'ok' });
      }),
    );
    renderView(kind);

    // Act
    await fill('Sup3rSecreto!');

    // Assert
    expect(await screen.findByText('Contraseña guardada')).toBeInTheDocument();
    expect(body).toEqual({
      token: 'tok-1',
      password: 'Sup3rSecreto!',
      confirmPassword: 'Sup3rSecreto!',
    });
  });

  it('ante un 401 ofrece pedir un enlace nuevo del mismo tipo', async () => {
    // Arrange
    let resent = 0;
    server.use(
      http.post(route, () =>
        HttpResponse.json({ message: 'vencido' }, { status: 401 }),
      ),
      http.post(resend, () => {
        resent += 1;
        // Un correo desconocido no se distingue de uno registrado.
        return HttpResponse.json({ message: 'no existe' }, { status: 404 });
      }),
    );
    renderView(kind);
    const user = await fill('Sup3rSecreto!');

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
    expect(resent).toBe(1);
  });

  it('ante un 400 muestra el motivo y deja corregir con el mismo enlace', async () => {
    // Arrange
    server.use(
      http.post(route, () =>
        HttpResponse.json(
          {
            success: false,
            error: { code: 400, message: 'Falta un número' },
          },
          { status: 400 },
        ),
      ),
    );
    renderView(kind);

    // Act
    await fill('Sup3rSecreto!');

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Falta un número',
    );
    expect(screen.getByLabelText('Nueva contraseña')).toBeInTheDocument();
  });
});
