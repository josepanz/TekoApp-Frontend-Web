/**
 * Suite: RateClientDialog (el profesional califica al cliente, con opcion anonima)
 * Casos: CP-WEB-RAT-306, ver test/qa/casos/CP-RAT.md
 * Tipo: unitaria   Prioridad: P2
 * Precondiciones: MSW; mensajes es.json.
 * Trazabilidad: DEF-WEB-022 (mismo defecto que el dialogo del cliente).
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { RateClientDialog } from './rate-client-dialog';

describe('RateClientDialog', () => {
  it('envia isAnonymous en true al marcar la opcion anonima', async () => {
    // Arrange
    const onRequest = vi.fn();
    server.use(
      http.post(
        '/api/backend/ratings/professional-to-client',
        async ({ request }) => {
          onRequest(await request.json());
          return HttpResponse.json({ referenceId: 'r1' }, { status: 201 });
        },
      ),
    );
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <RateClientDialog
          serviceId="svc-1"
          clientReferenceId="cli-1"
          clientName="Cliente A"
        />
      </QueryClientProvider>,
    );

    // Act
    await user.click(screen.getByRole('button', { name: 'Calificar cliente' }));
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
      clientId: 'cli-1',
      isAnonymous: true,
    });
  });
});
