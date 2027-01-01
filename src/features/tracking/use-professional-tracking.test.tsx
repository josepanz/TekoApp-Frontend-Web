/**
 * Suite: useProfessionalTracking (ticket de un solo uso, filtrado por referenceId y reconexión)
 * Casos: CP-WEB-TRK-320..323 (ver test/qa/casos/CP-TRK.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: MSW para `/api/realtime/ticket`; un socket doble por conexión; timers falsos.
 * Trazabilidad: contrato del socket `/locations` (`sessionExpired`, ticket de un solo uso)
 */
import { act, renderHook } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSocket, type FakeSocket } from '@/test/fake-socket';
import { server } from '@/test/msw/server';
import {
  useProfessionalTracking,
  type SocketFactory,
} from './use-professional-tracking';

const PRO = '5b0f1c0e-7a43-4d0e-9a55-0a1f6f2c9d11';
const OTHER = '11111111-2222-3333-4444-555555555555';
const LOCATION = {
  latitude: -25.28,
  longitude: -57.63,
  timestamp: '2026-12-28T10:00:00Z',
};

let issued = 0;

function withTickets() {
  server.use(
    http.get('/api/realtime/ticket', () =>
      HttpResponse.json({ ticket: `t${++issued}`, url: 'http://socket.test' }),
    ),
  );
}

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

async function start() {
  const sockets: FakeSocket[] = [];
  const factory = vi.fn<SocketFactory>(() => {
    const fake = fakeSocket();
    sockets.push(fake);
    return fake.socket;
  });
  const view = renderHook(() => useProfessionalTracking(PRO, factory));
  await vi.waitFor(() => expect(sockets).toHaveLength(1));
  return { view, factory, sockets };
}

describe('useProfessionalTracking', () => {
  beforeEach(() => {
    issued = 0;
    vi.useFakeTimers({ shouldAdvanceTime: true });
    withTickets();
  });
  afterEach(() => vi.useRealTimers());

  it('CP-WEB-TRK-320: ignora los eventos de otro profesional', async () => {
    // Arrange
    const { view, sockets } = await start();
    const [first] = sockets;
    await first.fire('subscriptionConfirmed', {
      professionalReferenceId: PRO,
    });

    // Act
    await first.fire('exactLocationUpdated', {
      professionalReferenceId: OTHER,
      location: LOCATION,
    });
    await first.fire('subscriptionRevoked', { professionalReferenceId: OTHER });
    await first.fire('subscriptionError', { professionalReferenceId: OTHER });

    // Assert
    expect(view.result.current.position).toBeNull();
    expect(view.result.current.status).toBe('live');
    expect(first.close).not.toHaveBeenCalled();
  });

  it('CP-WEB-TRK-321: ante sessionExpired pide un ticket nuevo y vuelve a suscribir', async () => {
    // Arrange
    const { view, factory, sockets } = await start();
    await sockets[0].fire('subscriptionConfirmed', {
      professionalReferenceId: PRO,
    });

    // Act
    await sockets[0].fire('sessionExpired', {});
    await sockets[0].fire('disconnect', 'io server disconnect');
    expect(view.result.current.status).toBe('connecting');
    await advance(1_100);
    await vi.waitFor(() => expect(sockets).toHaveLength(2));
    await sockets[1].fire('connect');

    // Assert
    expect(sockets[0].close).toHaveBeenCalled();
    expect(factory.mock.calls.map(([t]) => t.ticket)).toEqual(['t1', 't2']);
    expect(sockets[1].emit).toHaveBeenCalledWith('subscribeToProfessional', {
      professionalReferenceId: PRO,
    });
  });

  it.each([
    ['disconnect', 'transport close'],
    ['connect_error', new Error('websocket error')],
  ])(
    'CP-WEB-TRK-322: tras %s reconecta con un ticket nuevo',
    async (event, arg) => {
      // Arrange
      const { factory, sockets } = await start();

      // Act
      await sockets[0].fire(event, arg);
      await advance(1_100);

      // Assert
      await vi.waitFor(() => expect(sockets).toHaveLength(2));
      expect(factory.mock.calls[1][0].ticket).toBe('t2');
    },
  );

  it('CP-WEB-TRK-322: deja de reintentar tras varios fallos seguidos', async () => {
    // Arrange
    const { view, sockets } = await start();

    // Act
    for (let i = 0; i < 3; i++) {
      await sockets[i].fire('disconnect', 'transport close');
      await advance(10_000);
      await vi.waitFor(() => expect(sockets).toHaveLength(i + 2));
    }
    await sockets[3].fire('disconnect', 'transport close');
    await advance(60_000);

    // Assert
    expect(sockets).toHaveLength(4);
    expect(view.result.current.status).toBe('unavailable');
  });

  it('CP-WEB-TRK-322: una sesión vencida (ticket 401) al reconectar deja el seguimiento no disponible', async () => {
    // Arrange
    const { view, sockets } = await start();
    server.use(
      http.get('/api/realtime/ticket', () =>
        HttpResponse.json({ message: 'No autenticado' }, { status: 401 }),
      ),
    );

    // Act
    await sockets[0].fire('sessionExpired', {});
    await advance(60_000);

    // Assert
    await vi.waitFor(() =>
      expect(view.result.current.status).toBe('unavailable'),
    );
    expect(sockets).toHaveLength(1);
  });

  it('CP-WEB-TRK-322: desmontar cancela la reconexión pendiente', async () => {
    // Arrange
    const { view, sockets } = await start();
    await sockets[0].fire('sessionExpired', {});

    // Act
    view.unmount();
    await advance(60_000);

    // Assert
    expect(sockets).toHaveLength(1);
  });

  it('CP-WEB-TRK-323: locationUpdateError THROTTLED no cambia el estado', async () => {
    // Arrange
    const { view, sockets } = await start();
    await sockets[0].fire('subscriptionConfirmed', {
      professionalReferenceId: PRO,
    });

    // Act
    await sockets[0].fire('locationUpdateError', {
      success: false,
      error: 'x',
      code: 'THROTTLED',
      retryAfterMs: 3000,
    });

    // Assert
    expect(view.result.current.status).toBe('live');
    expect(sockets[0].close).not.toHaveBeenCalled();
  });
});
