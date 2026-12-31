/**
 * Suite: pantalla "Seguridad" (alta, códigos de recuperación, baja y regeneración).
 * Casos: CP-WEB-MFA-014..019 (ver test/qa/casos/CP-MFA.md)
 * Tipo: unitaria (componente y hooks)   Prioridad: P1
 * Precondiciones: MSW
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mfaError, mfaStatus, RECOVERY_CODES } from '@/test/msw/handlers/mfa';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, within } from '@/test/render';
import { MfaSettings } from './mfa-settings';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

let enabled = false;
const sent: unknown[] = [];

beforeEach(() => {
  vi.clearAllMocks();
  enabled = false;
  sent.length = 0;
  server.use(
    http.get('/api/backend/auth/mfa', () =>
      HttpResponse.json({ success: true, data: mfaStatus(enabled) }),
    ),
    http.post('/api/auth/mfa/disable', async ({ request }) => {
      sent.push(await request.json());
      enabled = false;
      return new HttpResponse(null, { status: 204 });
    }),
  );
});

function renderSettings() {
  const user = userEvent.setup();
  const client = createTestQueryClient();
  render(
    <QueryClientProvider client={client}>
      <MfaSettings />
    </QueryClientProvider>,
  );
  return { user, client };
}

const click = async (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(await screen.findByRole('button', { name }));

async function reachQr() {
  const context = renderSettings();
  await click(context.user, 'Activar');
  await context.user.type(
    screen.getByLabelText('Contraseña actual'),
    'Sup3rSecreto!',
  );
  await click(context.user, 'Continuar');
  await screen.findByRole('img', {
    name: 'Código QR para la app autenticadora',
  });
  return context;
}

describe('MfaSettings', () => {
  it('activa: QR y clave, código, y códigos de recuperación hasta confirmar que se guardaron', async () => {
    const { user, client } = await reachQr();
    expect(screen.getByTestId('mfa-secret')).toHaveTextContent(
      'JBSWY3DPEHPK3PXP',
    );

    await user.type(screen.getByLabelText('Código de la app'), '123456');
    enabled = true;
    await click(user, 'Activar verificación');

    const list = await screen.findByRole('list', {
      name: 'Códigos de recuperación',
    });
    expect(within(list).getAllByRole('listitem')).toHaveLength(
      RECOVERY_CODES.length,
    );
    const done = screen.getByRole('button', { name: 'Listo' });
    expect(done).toBeDisabled();
    await user.click(
      screen.getByRole('checkbox', {
        name: 'Ya guardé los códigos en un lugar seguro',
      }),
    );
    await user.click(done);

    expect(await screen.findByText('Activada')).toBeInTheDocument();
    expect(screen.queryByText(RECOVERY_CODES[0])).not.toBeInTheDocument();
    // Ni la contraseña ni el secreto ni los códigos quedan en la caché.
    expect(
      JSON.stringify(
        client
          .getMutationCache()
          .getAll()
          .map((m) => [m.state.data, m.state.variables]),
      ),
    ).not.toMatch(/Sup3rSecreto|JBSWY3DP|abcde-fgh23/);
  });

  it('copia los códigos al portapapeles', async () => {
    const { user } = await reachQr();
    await user.type(screen.getByLabelText('Código de la app'), '123456');
    await click(user, 'Activar verificación');

    await click(user, 'Copiar');

    expect(await navigator.clipboard.readText()).toBe(
      `${RECOVERY_CODES.join('\n')}\n`,
    );
    expect(toast.success).toHaveBeenCalledWith('Códigos copiados');
  });

  it.each([
    [
      'MFA_INVALID_CREDENTIALS',
      400,
      'La contraseña o el código no son correctos.',
    ],
    [
      'MFA_UNAVAILABLE',
      503,
      'La verificación en dos pasos no está disponible; probá en unos minutos.',
    ],
  ])('al activar, %s se explica arriba', async (code, status, message) => {
    server.use(http.post('/api/auth/mfa/enroll', () => mfaError(status, code)));
    const { user } = renderSettings();
    await click(user, 'Activar');
    await user.type(screen.getByLabelText('Contraseña actual'), 'mala');
    await click(user, 'Continuar');

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('con 429 indica cuántos minutos esperar', async () => {
    server.use(
      http.post('/api/auth/mfa/enroll', () =>
        mfaError(429, 'MFA_TOO_MANY_ATTEMPTS', { retryAfter: 600 }),
      ),
    );
    const { user } = renderSettings();
    await click(user, 'Activar');
    await user.type(screen.getByLabelText('Contraseña actual'), 'x');
    await click(user, 'Continuar');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Demasiados intentos. Probá de nuevo en 10 minutos.',
    );
  });

  it('si el alta venció vuelve a pedir la contraseña', async () => {
    server.use(
      http.post('/api/backend/auth/mfa/enroll/confirm', () =>
        mfaError(409, 'MFA_NOT_PENDING'),
      ),
    );
    const { user } = await reachQr();

    await user.type(screen.getByLabelText('Código de la app'), '123456');
    await click(user, 'Activar verificación');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El alta venció. Volvé a empezar.',
    );
    expect(screen.getByLabelText('Contraseña actual')).toBeInTheDocument();
  });

  it('desactiva con contraseña y código de recuperación', async () => {
    enabled = true;
    const { user } = renderSettings();
    await click(user, 'Desactivar');
    await user.type(screen.getByLabelText('Contraseña actual'), 'secreta');
    await click(user, 'Usar un código de recuperación');
    await user.type(
      screen.getByLabelText('Código de recuperación'),
      'abcde-fgh23',
    );
    await click(user, 'Desactivar verificación');

    expect(await screen.findByText('Desactivada')).toBeInTheDocument();
    expect(sent).toEqual([
      { password: 'secreta', recoveryCode: 'abcde-fgh23' },
    ]);
  });

  it('genera códigos nuevos con el código de la app', async () => {
    enabled = true;
    const { user } = renderSettings();
    expect(
      await screen.findByText('Te quedan 8 códigos de recuperación.'),
    ).toBeInTheDocument();
    await click(user, 'Generar códigos nuevos');
    await user.type(screen.getByLabelText('Código de la app'), '123456');
    await click(user, 'Generar');

    expect(
      await screen.findByRole('list', { name: 'Códigos de recuperación' }),
    ).toBeInTheDocument();
  });

  it('si falla la carga permite reintentar', async () => {
    server.use(
      http.get(
        '/api/backend/auth/mfa',
        () => HttpResponse.json({ message: 'x' }, { status: 500 }),
        { once: true },
      ),
    );
    const { user } = renderSettings();

    await click(user, 'Reintentar');

    expect(await screen.findByText('Desactivada')).toBeInTheDocument();
  });
});
