import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@/test/render';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { buildRating, ratingsHandlers } from '@/test/msw/handlers/ratings';
import { RatingsTable } from './ratings-table';

function renderRatingsTable() {
  const queryClient = createTestQueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <RatingsTable />
    </QueryClientProvider>,
  );
  return queryClient;
}

function mockScope(permissions: string[]) {
  server.use(
    http.get('/api/backend/auth/scope', () => {
      return HttpResponse.json({
        permissions: permissions.map((name) => ({ name })),
        roles: [],
      });
    }),
  );
}

describe('RatingsTable', () => {
  beforeEach(() => {
    server.use(...ratingsHandlers);
    mockScope(['admin:all']);
  });

  it('no renderiza nada si el usuario no tiene permiso de auditoría', async () => {
    // Arrange
    mockScope([]);

    // Act
    const queryClient = renderRatingsTable();

    // Assert
    await waitFor(() =>
      expect(queryClient.getQueryState(['auth', 'scope'])?.status).toBe(
        'success',
      ),
    );
    expect(
      screen.queryByText('Excelente trabajo, muy profesional y puntual.'),
    ).not.toBeInTheDocument();
  });

  it('muestra las filas de calificaciones una vez cargadas', async () => {
    // Arrange & Act
    renderRatingsTable();

    // Assert
    expect(
      await screen.findByText('Excelente trabajo, muy profesional y puntual.'),
    ).toBeInTheDocument();
    expect(screen.getByText('4.5')).toBeInTheDocument();
    expect(screen.getAllByText('Cliente → Profesional').length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText('Profesional → Cliente').length).toBeGreaterThan(
      0,
    );
  });

  it('muestra el badge de "Reportada" solo en la calificación reportada', async () => {
    // Arrange & Act
    renderRatingsTable();
    await screen.findByText('Excelente trabajo, muy profesional y puntual.');

    // Assert
    expect(screen.getAllByText('Reportada', { selector: 'span' })).toHaveLength(
      1,
    );
  });

  it('muestra "Anónimo" en vez de "#null" cuando la calificación es anónima y no hay ids', async () => {
    // Arrange
    server.use(
      http.get('/api/backend/admin/ratings', () =>
        HttpResponse.json([
          buildRating({
            userReferenceId: null,
            userName: null,
            professionalReferenceId: null,
            professionalName: null,
            isAnonymous: true,
          }),
        ]),
      ),
    );

    // Act
    renderRatingsTable();

    // Assert
    expect(await screen.findAllByText('Anónimo')).toHaveLength(2);
    expect(screen.queryByText('#null')).not.toBeInTheDocument();
  });

  it('muestra "Anónimo" aunque el backend mande el nombre real, si la calificación es anónima', async () => {
    // Arrange: el admin tiene permiso de auditoría, así que el backend le manda el nombre real
    // incluso en una calificación anónima — la UI igual respeta la elección de anonimato del
    // usuario y no expone el nombre.
    server.use(
      http.get('/api/backend/admin/ratings', () =>
        HttpResponse.json([
          buildRating({
            userReferenceId: 'u7a2b3c4-d5e6-7890-abcd-ef1234567890',
            userName: 'Nombre Real Del Usuario',
            professionalReferenceId: 'p20b3c4d-d5e6-7890-abcd-ef1234567890',
            professionalName: 'Nombre Real Del Profesional',
            isAnonymous: true,
          }),
        ]),
      ),
    );

    // Act
    renderRatingsTable();

    // Assert
    expect(await screen.findAllByText('Anónimo')).toHaveLength(2);
    expect(
      screen.queryByText('Nombre Real Del Usuario'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Nombre Real Del Profesional'),
    ).not.toBeInTheDocument();
  });

  it('muestra el nombre real del usuario y del profesional cuando la calificación no es anónima', async () => {
    // Arrange
    server.use(
      http.get('/api/backend/admin/ratings', () =>
        HttpResponse.json([
          buildRating({
            userReferenceId: 'u7a2b3c4-d5e6-7890-abcd-ef1234567890',
            userName: 'Carlos López',
            professionalReferenceId: 'p20b3c4d-d5e6-7890-abcd-ef1234567890',
            professionalName: 'Marta Ruiz',
            isAnonymous: false,
          }),
        ]),
      ),
    );

    // Act
    renderRatingsTable();

    // Assert
    expect(await screen.findByText('Carlos López')).toBeInTheDocument();
    expect(screen.getByText('Marta Ruiz')).toBeInTheDocument();
    expect(screen.queryByText('#u7a2b3c4')).not.toBeInTheDocument();
    expect(screen.queryByText('#p20b3c4d')).not.toBeInTheDocument();
  });

  it('recurre al id cuando la calificación no es anónima pero el backend no manda el nombre', async () => {
    // Arrange: caso defensivo — no debería pasar para admin/staff según el contrato del DTO,
    // pero el tipo sigue siendo nullable y no queremos romper la fila si pasa.
    server.use(
      http.get('/api/backend/admin/ratings', () =>
        HttpResponse.json([
          buildRating({
            userReferenceId: 'u7a2b3c4-d5e6-7890-abcd-ef1234567890',
            userName: null,
            professionalReferenceId: 'p20b3c4d-d5e6-7890-abcd-ef1234567890',
            professionalName: null,
            isAnonymous: false,
          }),
        ]),
      ),
    );

    // Act
    renderRatingsTable();

    // Assert
    expect(await screen.findByText('#u7a2b3c4')).toBeInTheDocument();
    expect(screen.getByText('#p20b3c4d')).toBeInTheDocument();
  });

  it('muestra un mensaje vacío cuando el backend no devuelve calificaciones', async () => {
    // Arrange
    server.use(
      http.get('/api/backend/admin/ratings', () =>
        HttpResponse.json({ data: [] }),
      ),
    );

    // Act
    renderRatingsTable();

    // Assert
    expect(
      await screen.findByText('No hay calificaciones para mostrar'),
    ).toBeInTheDocument();
  });

  it('muestra un mensaje de error si la carga falla', async () => {
    // Arrange
    server.use(
      http.get('/api/backend/admin/ratings', () =>
        HttpResponse.json({ message: 'Error interno' }, { status: 500 }),
      ),
    );

    // Act
    renderRatingsTable();

    // Assert
    expect(
      await screen.findByText(
        'No se pudo cargar la lista de calificaciones. Intentá recargar la página.',
      ),
    ).toBeInTheDocument();
  });

  it('no ofrece "Eliminar" ni selección en bloque: el backend solo deja borrar al autor', async () => {
    // Arrange & Act
    renderRatingsTable();
    await screen.findByText('Excelente trabajo, muy profesional y puntual.');

    // Assert
    expect(
      screen.queryByRole('button', { name: 'Eliminar' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('checkbox', { name: 'Seleccionar fila' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('columnheader', { name: 'Acciones' }),
    ).not.toBeInTheDocument();
  });
});
