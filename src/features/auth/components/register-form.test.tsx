import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { RegisterForm } from './register-form';

function renderRegisterForm() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <RegisterForm />
    </QueryClientProvider>,
  );
}

async function fillValidForm(
  user: ReturnType<typeof userEvent.setup>,
  overrides: Partial<Record<'email', string>> = {},
) {
  await user.type(screen.getByLabelText('Nombre'), 'Ana');
  await user.type(screen.getByLabelText('Apellido'), 'García');
  await user.type(
    screen.getByLabelText('Email'),
    overrides.email ?? 'ana@tekoapp.com.py',
  );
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
}

describe('RegisterForm', () => {
  it('muestra errores de validación si se envía el formulario vacío', async () => {
    // Arrange
    const user = userEvent.setup();
    renderRegisterForm();

    // Act
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    // Assert
    expect(
      await screen.findByText('El nombre es obligatorio'),
    ).toBeInTheDocument();
    expect(screen.getByText('El apellido es obligatorio')).toBeInTheDocument();
    expect(
      screen.getByText('Debés aceptar los términos y condiciones'),
    ).toBeInTheDocument();
  });

  it('muestra un error cuando las contraseñas no coinciden', async () => {
    // Arrange
    const user = userEvent.setup();
    renderRegisterForm();

    // Act
    await user.type(screen.getByLabelText('Contraseña'), 'Sup3rSecreto!');
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'OtraCosa!');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    // Assert
    expect(
      await screen.findByText('Las contraseñas no coinciden'),
    ).toBeInTheDocument();
  });

  // CP-WEB-ENUM-005
  it.each(['nuevo@tekoapp.com.py', 'ya-existe@tekoapp.com.py'])(
    'confirma "revisá tu correo" igual para %s',
    async (email) => {
      // Arrange
      const user = userEvent.setup();
      renderRegisterForm();

      // Act
      await fillValidForm(user, { email });
      await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

      // Assert
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Revisá tu correo',
      );
      expect(screen.getByRole('status')).toHaveTextContent(
        'Tenés que confirmar tu correo antes de iniciar sesión',
      );
      expect(
        screen.queryByRole('button', { name: 'Crear cuenta' }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Iniciá sesión' }),
      ).toHaveAttribute('href', '/login');
    },
  );

  // CP-WEB-ENUM-006
  it('ante un 429 muestra el error y conserva el formulario', async () => {
    server.use(
      http.post('/api/auth/register', () =>
        HttpResponse.json(
          {
            success: false,
            error: { code: 429, message: 'Demasiados pedidos' },
          },
          { status: 429 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderRegisterForm();

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText('Demasiados pedidos')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Crear cuenta' }),
    ).toBeInTheDocument();
  });
});
