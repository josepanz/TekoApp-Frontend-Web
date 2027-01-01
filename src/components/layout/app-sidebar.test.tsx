import { QueryClientProvider } from '@tanstack/react-query';
import { HttpResponse, http } from 'msw';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@/test/render';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { professionalModeHandlers } from '@/test/msw/handlers/professional-mode';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from './app-sidebar';

let mockPathname = '/';
vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

function renderSidebar(
  variant: 'client' | 'pro' | 'admin' = 'client',
  permissions?: readonly string[],
) {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <SidebarProvider>
        <AppSidebar variant={variant} permissions={permissions} />
      </SidebarProvider>
    </QueryClientProvider>,
  );
}

describe('AppSidebar', () => {
  beforeEach(() => {
    mockPathname = '/';
    // Sin perfil profesional por default — mismo patrón que mode-switcher.test.tsx.
    server.use(
      http.get('/api/backend/professionals/me', () =>
        HttpResponse.json(
          { message: 'Profesional no encontrado' },
          { status: 404 },
        ),
      ),
    );
  });

  it('no muestra el grupo "Cambiar de modo" si el usuario no tiene otro modo disponible', async () => {
    // Arrange & Act
    renderSidebar('client');

    // Assert: ni el label ni el separador quedan huérfanos en el DOM.
    await waitFor(() =>
      expect(screen.queryByText('Cambiar de modo')).not.toBeInTheDocument(),
    );
  });

  it('muestra el grupo "Cambiar de modo" con el link correspondiente si el usuario tiene 2+ modos', async () => {
    // Arrange
    server.use(...professionalModeHandlers);

    // Act
    renderSidebar('client');

    // Assert
    expect(await screen.findByText('Cambiar de modo')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /modo profesional/i }),
    ).toHaveAttribute('href', '/pro');
  });

  it('admin con admin:all ve todos los items del backoffice', () => {
    renderSidebar('admin', ['admin:all']);

    expect(screen.getByRole('link', { name: 'Usuarios' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Resumen' })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Documentos legales' }),
    ).toBeInTheDocument();
  });

  it('compliance ve solo los items de Legal', () => {
    renderSidebar('admin', ['legal.config:manage', 'legal.consent-audit:read']);

    expect(
      screen.getByRole('link', { name: 'Documentos legales' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Políticas de retención' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Auditoría de consentimiento' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Usuarios' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Resumen' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Pagos' })).toBeNull();
  });

  it('un permiso suelto muestra solo su item', () => {
    renderSidebar('admin', ['payments.audit:read']);

    expect(screen.getByRole('link', { name: 'Pagos' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Calificaciones' })).toBeNull();
  });

  it('en /admin/users solo "Usuarios" queda activo, no "Resumen" (UI-WEB-001)', () => {
    mockPathname = '/admin/users';
    renderSidebar('admin', ['admin:all']);

    expect(screen.getByRole('link', { name: 'Usuarios' })).toHaveAttribute(
      'data-active',
    );
    expect(screen.getByRole('link', { name: 'Resumen' })).not.toHaveAttribute(
      'data-active',
    );
  });

  it('agrupa los items del admin y cada grupo se colapsa (UI-WEB-003)', async () => {
    const user = userEvent.setup();
    renderSidebar('admin', ['admin:all']);

    const finance = screen.getByRole('button', { name: 'Finanzas' });
    expect(finance).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Pagos' })).toBeVisible();

    await user.click(finance);

    expect(finance).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Pagos' })).toBeNull();
    // Los otros grupos no se tocan.
    expect(screen.getByRole('link', { name: 'Usuarios' })).toBeVisible();
  });

  it('el gate por permisos omite los grupos sin items permitidos (UI-WEB-003)', () => {
    renderSidebar('admin', ['payments.audit:read']);

    expect(
      screen.getByRole('button', { name: 'Finanzas' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cumplimiento' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sistema' })).toBeNull();
  });
});
