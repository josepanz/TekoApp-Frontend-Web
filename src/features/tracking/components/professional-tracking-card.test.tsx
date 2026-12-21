/**
 * Suite: ProfessionalTrackingCard + useProfessionalTracking (seguimiento exacto por WebSocket)
 * Casos: CP-WEB-TRK-311..312 (ver test/qa/casos/CP-TRK.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: MSW para `/api/realtime/ticket`; socket doble inyectado (sin red real).
 * Trazabilidad: W4 M8; `exactLocationUpdated` solo en la sala del profesional, `subscriptionError` si no hay
 *   permiso, `subscriptionRevoked` al completarse el servicio, JWT rechazado = `io server disconnect`.
 */
import { act, render, screen, waitFor } from '@/test/render';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import type { TrackingSocket } from '../use-professional-tracking';
import { ProfessionalTrackingCard } from './professional-tracking-card';

type Handler = (...args: never[]) => void;

function fakeSocket() {
  const handlers = new Map<string, Handler>();
  const emit = vi.fn();
  const close = vi.fn();
  const socket = {
    on: (event: string, handler: Handler) => {
      handlers.set(event, handler);
      return socket;
    },
    emit,
    close,
    connect: vi.fn(),
  } as unknown as TrackingSocket;
  const fire = (event: string, ...args: unknown[]) =>
    act(() => (handlers.get(event) as (...a: unknown[]) => void)(...args));
  return { socket, emit, close, fire };
}

const PRO_UUID = '5b0f1c0e-7a43-4d0e-9a55-0a1f6f2c9d11';

function withTicket() {
  server.use(
    http.get('/api/realtime/ticket', () =>
      HttpResponse.json({ token: 't', url: 'http://localhost:3100' }),
    ),
  );
}

describe('ProfessionalTrackingCard', () => {
  it('se suscribe al profesional al conectar y muestra la posicion exacta recibida', async () => {
    // Arrange
    withTicket();
    const fake = fakeSocket();
    render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        professionalId={2}
        professionalName="Pro Aprobado"
        createSocket={() => fake.socket}
      />,
    );
    await waitFor(() =>
      expect(screen.getByTestId('tracking-card')).toBeTruthy(),
    );
    await waitFor(() => expect(fake.close).not.toHaveBeenCalled());

    // Act
    await fake.fire('connect');
    await fake.fire('subscriptionConfirmed');
    await fake.fire('exactLocationUpdated', {
      professionalId: 2,
      location: {
        latitude: -25.28,
        longitude: -57.63,
        timestamp: '2026-12-18T22:00:00.000Z',
      },
    });

    // Assert
    expect(fake.emit).toHaveBeenCalledWith('subscribeToProfessional', {
      professionalId: PRO_UUID,
    });
    expect(screen.getByTestId('tracking-status')).toHaveTextContent('En vivo');
    expect(screen.getByTestId('tracking-position')).toHaveTextContent(
      'Latitud -25.28000, longitud -57.63000',
    );
  });

  it('ignora posiciones de otro profesional', async () => {
    // Arrange
    withTicket();
    const fake = fakeSocket();
    render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        professionalId={2}
        createSocket={() => fake.socket}
      />,
    );
    await waitFor(() =>
      expect(screen.getByTestId('tracking-hint')).toBeTruthy(),
    );
    await fake.fire('connect');

    // Act
    await fake.fire('exactLocationUpdated', {
      professionalId: 99,
      location: {
        latitude: 1,
        longitude: 2,
        timestamp: '2026-12-18T22:00:00Z',
      },
    });

    // Assert
    expect(screen.queryByTestId('tracking-position')).toBeNull();
  });

  it.each([
    ['subscriptionError', 'forbidden', 'Sin acceso'],
    ['subscriptionRevoked', 'ended', 'Finalizado'],
    ['connect_error', 'unavailable', 'No disponible'],
  ])('al recibir %s pasa a %s', async (event, status, label) => {
    // Arrange
    withTicket();
    const fake = fakeSocket();
    render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        professionalId={2}
        createSocket={() => fake.socket}
      />,
    );
    await waitFor(() =>
      expect(screen.getByTestId('tracking-hint')).toBeTruthy(),
    );

    // Act
    await fake.fire(event, new Error('x'));

    // Assert
    expect(screen.getByTestId('tracking-card')).toHaveAttribute(
      'data-status',
      status,
    );
    expect(screen.getByTestId('tracking-status')).toHaveTextContent(label);
  });

  it('un token inválido (connect_error unauthorized) deja el seguimiento no disponible y cierra el socket', async () => {
    // Arrange
    withTicket();
    const fake = fakeSocket();
    render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        professionalId={2}
        createSocket={() => fake.socket}
      />,
    );
    await waitFor(() =>
      expect(screen.getByTestId('tracking-hint')).toBeTruthy(),
    );

    // Act
    await fake.fire('connect_error', new Error('unauthorized'));

    // Assert
    expect(screen.getByTestId('tracking-status')).toHaveTextContent(
      'No disponible',
    );
    expect(fake.close).toHaveBeenCalled();
  });

  it('sin id numérico (solo UUID) acepta la posición emitida sin filtrar', async () => {
    // Arrange
    withTicket();
    const fake = fakeSocket();
    render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        createSocket={() => fake.socket}
      />,
    );
    await waitFor(() =>
      expect(screen.getByTestId('tracking-hint')).toBeTruthy(),
    );

    // Act
    await fake.fire('exactLocationUpdated', {
      professionalId: 7,
      location: {
        latitude: 1,
        longitude: 2,
        timestamp: '2026-12-18T22:00:00Z',
      },
    });

    // Assert
    expect(screen.getByTestId('tracking-position')).toBeTruthy();
  });

  it('cierra la suscripción con el UUID al desmontar', async () => {
    // Arrange
    withTicket();
    const fake = fakeSocket();
    const view = render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        professionalId={2}
        createSocket={() => fake.socket}
      />,
    );
    await waitFor(() =>
      expect(screen.getByTestId('tracking-hint')).toBeTruthy(),
    );

    // Act
    view.unmount();

    // Assert
    expect(fake.emit).toHaveBeenCalledWith('unsubscribeFromProfessional', {
      professionalId: PRO_UUID,
    });
  });

  it('un JWT rechazado (io server disconnect) deja el seguimiento no disponible', async () => {
    // Arrange
    withTicket();
    const fake = fakeSocket();
    render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        professionalId={2}
        createSocket={() => fake.socket}
      />,
    );
    await waitFor(() =>
      expect(screen.getByTestId('tracking-hint')).toBeTruthy(),
    );

    // Act
    await fake.fire('disconnect', 'io server disconnect');

    // Assert
    expect(screen.getByTestId('tracking-status')).toHaveTextContent(
      'No disponible',
    );
  });

  it('sin sesion (ticket 401) queda no disponible y no abre el socket', async () => {
    // Arrange
    server.use(
      http.get('/api/realtime/ticket', () =>
        HttpResponse.json({ message: 'No autenticado' }, { status: 401 }),
      ),
    );
    const factory = vi.fn();

    // Act
    render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        professionalId={2}
        createSocket={factory}
      />,
    );

    // Assert
    await waitFor(() =>
      expect(screen.getByTestId('tracking-status')).toHaveTextContent(
        'No disponible',
      ),
    );
    expect(factory).not.toHaveBeenCalled();
  });

  it('cierra el socket al desmontar', async () => {
    // Arrange
    withTicket();
    const fake = fakeSocket();
    const view = render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        professionalId={2}
        createSocket={() => fake.socket}
      />,
    );
    await waitFor(() =>
      expect(screen.getByTestId('tracking-hint')).toBeTruthy(),
    );

    // Act
    view.unmount();

    // Assert
    expect(fake.close).toHaveBeenCalled();
  });

  it('cierra el socket en los estados terminales para no volver a suscribir al reconectar', async () => {
    // Arrange
    withTicket();
    const fake = fakeSocket();
    render(
      <ProfessionalTrackingCard
        professionalReferenceId={PRO_UUID}
        professionalId={2}
        createSocket={() => fake.socket}
      />,
    );
    await waitFor(() =>
      expect(screen.getByTestId('tracking-hint')).toBeTruthy(),
    );

    // Act
    await fake.fire('subscriptionRevoked');

    // Assert
    expect(fake.close).toHaveBeenCalled();
  });
});
