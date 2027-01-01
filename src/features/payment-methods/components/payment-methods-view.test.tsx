/**
 * Suite: Métodos de pago del cliente (W3b-5).
 * Casos: CP-WEB-PAY-311..317 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET/POST/PUT/DELETE /payments/methods.
 * Trazabilidad: plan maestro §8a pantalla 5; default único, baja y no borrar el último método.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { PaymentMethodsView } from './payment-methods-view';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const method = (id: string, over: Record<string, unknown> = {}) => ({
  referenceId: id,
  type: 'CREDIT_CARD',
  provider: 'DINELCO',
  name: `Tarjeta ${id}`,
  isDefault: false,
  isActive: true,
  details: {
    cardBrand: 'visa',
    cardLast4: '4242',
    cardExpMonth: 12,
    cardExpYear: 2099,
  },
  ...over,
});

function renderView() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <PaymentMethodsView />
    </QueryClientProvider>,
  );
}

const list = (data: unknown[]) =>
  http.get('/api/backend/payments/methods', () => HttpResponse.json(data));

describe('PaymentMethodsView', () => {
  it('lista los métodos con marca, últimos 4 y vencimiento, y marca el predeterminado', async () => {
    server.use(list([method('a', { isDefault: true }), method('b')]));
    renderView();

    const row = (await screen.findByText('Tarjeta a')).closest('tr')!;
    expect(within(row).getByText('Predeterminado')).toBeInTheDocument();
    expect(row).toHaveTextContent('Visa •••• 4242 · vence 12/2099');
    // El predeterminado no ofrece "Hacer predeterminado".
    expect(
      within(row).queryByRole('button', { name: /Hacer predeterminado/ }),
    ).not.toBeInTheDocument();
  });

  it('hace predeterminado otro método con PUT isDefault', async () => {
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      list([method('a', { isDefault: true }), method('b')]),
      http.put('/api/backend/payments/methods/b', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(method('b', { isDefault: true }));
      }),
    );
    renderView();

    await user.click(
      await screen.findByRole('button', {
        name: 'Hacer predeterminado Tarjeta b',
      }),
    );
    await waitFor(() => expect(body).toEqual({ isDefault: true }));
  });

  it('no deja eliminar el único método de pago', async () => {
    server.use(list([method('a', { isDefault: true })]));
    renderView();

    const del = await screen.findByRole('button', {
      name: 'Eliminar Tarjeta a',
    });
    expect(del).toBeDisabled();
    expect(
      screen.getByText(/Es tu único método de pago/, { selector: 'p' }),
    ).toBeInTheDocument();
  });

  it('elimina un método tras confirmar', async () => {
    const user = userEvent.setup();
    let deleted = '';
    server.use(
      list([method('a', { isDefault: true }), method('b')]),
      http.delete('/api/backend/payments/methods/:id', ({ params }) => {
        deleted = String(params.id);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderView();

    await user.click(
      await screen.findByRole('button', { name: 'Eliminar Tarjeta b' }),
    );
    expect(await screen.findByText('¿Eliminar Tarjeta b?')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
    await waitFor(() => expect(deleted).toBe('b'));
  });

  it('valida el formulario de alta y envía solo marca, últimos 4 y vencimiento', async () => {
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      list([]),
      http.post('/api/backend/payments/methods', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(method('new'), { status: 201 });
      }),
    );
    renderView();

    await user.click(
      await screen.findByRole('button', { name: 'Agregar método' }),
    );
    const dialog = await screen.findByRole('dialog');
    await user.click(
      within(dialog).getByRole('button', { name: 'Guardar método' }),
    );
    expect(
      await within(dialog).findByText('Ingresá exactamente 4 dígitos'),
    ).toBeInTheDocument();
    expect(body).toBeUndefined();

    await user.type(within(dialog).getByLabelText('Nombre'), 'Visa personal');
    await user.click(within(dialog).getByLabelText('Marca'));
    await user.click(await screen.findByRole('option', { name: 'Visa' }));
    await user.type(within(dialog).getByLabelText('Últimos 4 dígitos'), '4242');
    await user.type(within(dialog).getByLabelText('Mes de vencimiento'), '12');
    await user.type(
      within(dialog).getByLabelText('Año de vencimiento'),
      '2099',
    );
    await user.click(
      within(dialog).getByRole('button', { name: 'Guardar método' }),
    );

    await waitFor(() =>
      expect(body).toEqual({
        name: 'Visa personal',
        type: 'CREDIT_CARD',
        provider: 'DINELCO',
        isDefault: true,
        details: {
          cardLast4: '4242',
          cardBrand: 'visa',
          cardExpMonth: 12,
          cardExpYear: 2099,
        },
      }),
    );
  });

  it('rechaza una tarjeta vencida', async () => {
    const user = userEvent.setup();
    server.use(list([]));
    renderView();

    await user.click(
      await screen.findByRole('button', { name: 'Agregar método' }),
    );
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Nombre'), 'Vieja');
    await user.type(within(dialog).getByLabelText('Mes de vencimiento'), '13');
    await user.type(
      within(dialog).getByLabelText('Año de vencimiento'),
      '2001',
    );
    await user.click(
      within(dialog).getByRole('button', { name: 'Guardar método' }),
    );

    expect(
      await within(dialog).findByText('Ingresá un mes entre 1 y 12'),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText('Ingresá un año vigente'),
    ).toBeInTheDocument();
  });

  it('muestra los estados vacío y de error', async () => {
    server.use(list([]));
    const { unmount } = renderView();
    expect(
      await screen.findByText('Todavía no guardaste métodos de pago'),
    ).toBeInTheDocument();
    unmount();

    server.use(
      http.get('/api/backend/payments/methods', () =>
        HttpResponse.json({ message: 'x' }, { status: 500 }),
      ),
    );
    renderView();
    expect(
      await screen.findByText(/No se pudieron cargar tus métodos de pago/),
    ).toBeInTheDocument();
  });
});
