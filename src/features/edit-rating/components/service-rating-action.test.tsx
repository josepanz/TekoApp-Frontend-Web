/**
 * Suite: ServiceRatingAction / EditRatingDialog (editar la calificación propia, OBS-WEB-W4-02)
 * Casos: CP-WEB-RAT-308 (ver test/qa/casos/CP-RAT.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: MSW; mensajes es.json.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { buildRating } from '@/test/msw/handlers/ratings';
import { ServiceRatingAction } from './service-rating-action';

function renderAction() {
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ServiceRatingAction
        serviceId="svc-1"
        authoredType="CLIENT_TO_PROFESSIONAL"
      >
        <button>Calificar profesional</button>
      </ServiceRatingAction>
    </QueryClientProvider>,
  );
}

const HOUR = 60 * 60 * 1000;

describe('ServiceRatingAction', () => {
  it('sin calificación propia muestra la acción de calificar', async () => {
    // Arrange & Act
    renderAction();

    // Assert
    expect(
      await screen.findByRole('button', { name: 'Calificar profesional' }),
    ).toBeInTheDocument();
  });

  it('con calificación propia dentro de la ventana permite editarla con PATCH', async () => {
    // Arrange
    const onPatch = vi.fn();
    server.use(
      http.get('/api/backend/ratings/service/svc-1', () =>
        HttpResponse.json([
          buildRating({
            referenceId: 'rat-1',
            type: 'CLIENT_TO_PROFESSIONAL',
            rating: 3,
            createdAt: new Date(Date.now() - HOUR).toISOString(),
          }),
        ]),
      ),
      http.patch('/api/backend/ratings/:id', async ({ request, params }) => {
        onPatch(params.id, await request.json());
        return HttpResponse.json(buildRating({ rating: 5 }));
      }),
    );
    const user = userEvent.setup();
    renderAction();

    // Act
    await user.click(
      await screen.findByRole('button', { name: 'Editar calificación' }),
    );
    const input = await screen.findByLabelText('Calificación (1-5)');
    await user.clear(input);
    await user.type(input, '5');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    // Assert
    await waitFor(() => expect(onPatch).toHaveBeenCalled());
    expect(onPatch.mock.calls[0][0]).toBe('rat-1');
    expect(onPatch.mock.calls[0][1]).toMatchObject({ rating: 5 });
    expect(
      screen.queryByRole('button', { name: 'Calificar profesional' }),
    ).not.toBeInTheDocument();
  });

  it('pasadas las 24 h queda de solo lectura, sin botón de editar', async () => {
    // Arrange
    server.use(
      http.get('/api/backend/ratings/service/svc-1', () =>
        HttpResponse.json([
          buildRating({
            type: 'CLIENT_TO_PROFESSIONAL',
            createdAt: new Date(Date.now() - 25 * HOUR).toISOString(),
          }),
        ]),
      ),
    );

    // Act
    renderAction();

    // Assert
    expect(
      await screen.findByText('Ya no se puede editar'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Editar calificación' }),
    ).not.toBeInTheDocument();
  });

  it('ignora la calificación de la contraparte (otro tipo) y sigue ofreciendo calificar', async () => {
    // Arrange
    server.use(
      http.get('/api/backend/ratings/service/svc-1', () =>
        HttpResponse.json([buildRating({ type: 'PROFESSIONAL_TO_CLIENT' })]),
      ),
    );

    // Act
    renderAction();

    // Assert
    expect(
      await screen.findByRole('button', { name: 'Calificar profesional' }),
    ).toBeInTheDocument();
  });
});
