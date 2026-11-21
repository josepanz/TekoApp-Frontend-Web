/**
 * Suite: Cupón en el pago (validar con serviceId, aplicar y mostrar el descuento) (W3b-6).
 * Casos: CP-WEB-PAY-321..324 (ver test/qa/casos/CP-PAY.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con POST /promotions/validate y /promotions/apply.
 * Trazabilidad: plan maestro §8a pantalla 6; validate acepta serviceId opcional; un cupón inválido
 *   responde 201 con isValid:false y el motivo en message.
 */
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor } from '@/test/render';
import { CouponBox, type AppliedCoupon } from './coupon-box';

function Harness() {
  const [applied, setApplied] = useState<AppliedCoupon | null>(null);
  return (
    <CouponBox
      serviceId="svc-1"
      serviceAmount={200000}
      applied={applied}
      onApplied={setApplied}
      onRemove={() => setApplied(null)}
    />
  );
}

function renderBox() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <Harness />
    </QueryClientProvider>,
  );
}

describe('CouponBox', () => {
  it('valida con el serviceId, aplica y muestra el descuento; luego se puede quitar', async () => {
    const user = userEvent.setup();
    let validateBody: unknown;
    let applyBody: unknown;
    server.use(
      http.post('/api/backend/promotions/validate', async ({ request }) => {
        validateBody = await request.json();
        return HttpResponse.json(
          { isValid: true, discountAmount: 20000 },
          { status: 201 },
        );
      }),
      http.post('/api/backend/promotions/apply', async ({ request }) => {
        applyBody = await request.json();
        return HttpResponse.json(
          { success: true, discountAmount: 20000, finalAmount: 180000 },
          { status: 201 },
        );
      }),
    );
    renderBox();

    await user.type(
      screen.getByLabelText('Cupón de descuento'),
      'bienvenida10',
    );
    await user.click(screen.getByRole('button', { name: 'Validar' }));
    expect(
      await screen.findByText(
        /BIENVENIDA10 es válido: te descuenta Gs\.?\s?20\.000/,
      ),
    ).toBeInTheDocument();
    expect(validateBody).toEqual({
      code: 'BIENVENIDA10',
      serviceAmount: 200000,
      serviceId: 'svc-1',
    });

    await user.click(screen.getByRole('button', { name: 'Aplicar cupón' }));
    const applied = await screen.findByTestId('coupon-applied');
    expect(applied).toHaveTextContent('BIENVENIDA10');
    expect(applied).toHaveTextContent(/te ahorra Gs\.?\s?20\.000/);
    expect(applyBody).toEqual({
      promotionCode: 'BIENVENIDA10',
      serviceAmount: 200000,
      serviceId: 'svc-1',
    });

    await user.click(screen.getByRole('button', { name: 'Quitar cupón' }));
    expect(screen.getByTestId('coupon-box')).toBeInTheDocument();
  });

  it('un cupón vencido muestra el motivo del backend y no ofrece aplicar', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('/api/backend/promotions/validate', () =>
        HttpResponse.json(
          {
            isValid: false,
            discountAmount: 0,
            message: 'La promoción no está activa o ha expirado',
          },
          { status: 201 },
        ),
      ),
    );
    renderBox();

    await user.type(screen.getByLabelText('Cupón de descuento'), 'VIEJO');
    await user.click(screen.getByRole('button', { name: 'Validar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La promoción no está activa o ha expirado',
    );
    expect(
      screen.queryByRole('button', { name: 'Aplicar cupón' }),
    ).not.toBeInTheDocument();
  });

  it('un cupón con regla de servicio que no cumple muestra el mensaje de apply fallido', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('/api/backend/promotions/validate', () =>
        HttpResponse.json(
          { isValid: true, discountAmount: 10000 },
          { status: 201 },
        ),
      ),
      http.post('/api/backend/promotions/apply', () =>
        HttpResponse.json(
          {
            success: false,
            discountAmount: 0,
            finalAmount: 200000,
            message: 'Ya usaste esta promoción',
          },
          { status: 201 },
        ),
      ),
    );
    renderBox();

    await user.type(screen.getByLabelText('Cupón de descuento'), 'UNAVEZ');
    await user.click(screen.getByRole('button', { name: 'Validar' }));
    await user.click(
      await screen.findByRole('button', { name: 'Aplicar cupón' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ya usaste esta promoción',
    );
    expect(screen.queryByTestId('coupon-applied')).not.toBeInTheDocument();
  });

  it('un error HTTP se informa y el campo vacío no valida', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('/api/backend/promotions/validate', () =>
        HttpResponse.json(
          {
            success: false,
            error: {
              code: 400,
              message: 'Código inválido',
              error: 'Bad Request',
              timestamp: '',
              path: '',
            },
          },
          { status: 400 },
        ),
      ),
    );
    renderBox();

    expect(screen.getByRole('button', { name: 'Validar' })).toBeDisabled();
    await user.type(screen.getByLabelText('Cupón de descuento'), 'X');
    await user.click(screen.getByRole('button', { name: 'Validar' }));
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Código inválido'),
    );
  });
});
