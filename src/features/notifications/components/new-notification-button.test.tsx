/**
 * Suite: botón de alta que también se abre con `?create=1`.
 * Casos: CP-WEB-PAL-012 (ver test/qa/casos/CP-PAL.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: doble de next/navigation con URL en memoria.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { currentUrl, setUrl } from '@/test/navigation';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor } from '@/test/render';
import { NewNotificationButton } from './new-notification-button';

vi.mock('next/navigation', () => import('@/test/navigation'));

const renderButton = () =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <NewNotificationButton />
    </QueryClientProvider>,
  );

beforeEach(() => setUrl('/admin'));

describe('NewNotificationButton', () => {
  it('abre el alta con ?create=1 y lo quita de la URL al cerrar', async () => {
    const user = userEvent.setup();
    setUrl('/admin?create=1');
    renderButton();
    expect(await screen.findByRole('dialog')).toHaveAccessibleName(
      'Nueva notificación',
    );

    await user.keyboard('{Escape}');

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(currentUrl()).toBe('/admin');
  });

  it('sin el parámetro abre solo con su botón', async () => {
    const user = userEvent.setup();
    renderButton();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button'));

    expect(await screen.findByRole('dialog')).toHaveAccessibleName(
      'Nueva notificación',
    );
    expect(currentUrl()).toBe('/admin');
  });
});
