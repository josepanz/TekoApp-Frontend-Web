/**
 * Suite: RateProfessionalDialog (calificar al profesional, con opcion anonima)
 * Casos: CP-WEB-RAT-302 (DEF-WEB-022), ver test/qa/casos/CP-RAT.md
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: MSW; mensajes es.json.
 * Trazabilidad: DEF-WEB-022 (isAnonymous iba fijo en false).
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { RateProfessionalDialog } from './rate-professional-dialog';

async function renderAndOpen(onRequest: (body: unknown) => void) {
  server.use(
    http.post('/api/backend/ratings', async ({ request }) => {
      onRequest(await request.json());
      return HttpResponse.json({ referenceId: 'r1' }, { status: 201 });
    }),
  );
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RateProfessionalDialog
        serviceRequestId="svc-1"
        professionalUserReferenceId="pro-user-1"
        professionalName="Pro Aprobado"
      />
    </QueryClientProvider>,
  );
  await user.click(
    screen.getByRole('button', { name: 'Calificar profesional' }),
  );
  return user;
}

describe('RateProfessionalDialog', () => {
  it('envia isAnonymous en false por defecto', async () => {
    // Arrange
    const onRequest = vi.fn();
    const user = await renderAndOpen(onRequest);

    // Act
    await user.click(
      await screen.findByRole('button', { name: 'Enviar calificación' }),
    );

    // Assert
    await waitFor(() => expect(onRequest).toHaveBeenCalled());
    expect(onRequest.mock.calls[0][0]).toMatchObject({ isAnonymous: false });
  });

  it('envia isAnonymous en true al marcar la opcion anonima', async () => {
    // Arrange
    const onRequest = vi.fn();
    const user = await renderAndOpen(onRequest);

    // Act
    await user.click(
      await screen.findByRole('checkbox', {
        name: 'Calificar de forma anónima',
      }),
    );
    await user.click(
      screen.getByRole('button', { name: 'Enviar calificación' }),
    );

    // Assert
    await waitFor(() => expect(onRequest).toHaveBeenCalled());
    expect(onRequest.mock.calls[0][0]).toMatchObject({
      serviceRequestId: 'svc-1',
      professionalId: 'pro-user-1',
      isAnonymous: true,
    });
  });
});
