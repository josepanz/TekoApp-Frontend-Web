'use client';

import { useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';

export type TrackingStatus =
  'connecting' | 'live' | 'forbidden' | 'ended' | 'unavailable';

export interface TrackingPosition {
  latitude: number;
  longitude: number;
  timestamp: string;
}

interface Ticket {
  token: string;
  url: string;
}

/** Subconjunto de `Socket` que usa el hook; permite inyectar un doble en los tests. */
export type TrackingSocket = Pick<Socket, 'on' | 'emit' | 'close' | 'connect'>;

export type SocketFactory = (ticket: Ticket) => TrackingSocket;

const defaultFactory: SocketFactory = ({ token, url }) =>
  io(`${url}/locations`, {
    auth: { token },
    transports: ['websocket'],
    reconnectionAttempts: 3,
  });

// El access token vive en una cookie httpOnly: el browser lo obtiene en memoria de `/api/realtime/ticket`
// solo para el handshake del socket (ver documentation/architecture.md, "Realtime").
async function fetchTicket(): Promise<Ticket | null> {
  const response = await fetch('/api/realtime/ticket');
  if (!response.ok) return null;
  const body = (await response.json()) as Partial<Ticket>;
  return body.token && body.url ? { token: body.token, url: body.url } : null;
}

interface ExactLocationPayload {
  professionalId: number | string;
  location: TrackingPosition;
}

/**
 * Seguimiento de la posicion EXACTA de un profesional por el WebSocket del backend. Solo recibe la sala
 * `professional:<id>` si el backend autoriza la suscripcion (servicio activo del cliente, el propio
 * profesional o admin); al completarse el servicio el backend expulsa al suscriptor (`subscriptionRevoked`).
 * Al cambiar `professionalId` el llamador debe remontar el componente (`key`) para reiniciar el estado.
 * El socket es un recurso de ciclo de vida del componente, no estado de servidor: por eso `useEffect`.
 */
export interface TrackingTarget {
  /** `referenceId` (UUID) del profesional: lo que esperan `subscribeToProfessional`/`unsubscribeFromProfessional`. */
  referenceId: string;
  /**
   * Id NUMÉRICO del profesional: los eventos emitidos (`exactLocationUpdated`, `subscriptionRevoked`) siguen
   * trayendo ese id y no el UUID. Si se conoce se filtran las posiciones de otro profesional; si no (staff
   * que sigue por UUID) no se filtra, porque el socket solo tiene esa suscripción.
   */
  id?: number;
}

export function useProfessionalTracking(
  target: TrackingTarget | null,
  createSocket: SocketFactory = defaultFactory,
) {
  const referenceId = target?.referenceId ?? null;
  const numericId = target?.id;
  const [status, setStatus] = useState<TrackingStatus>('connecting');
  const [position, setPosition] = useState<TrackingPosition | null>(null);

  useEffect(() => {
    if (referenceId === null) return;
    let cancelled = false;
    let socket: TrackingSocket | null = null;

    void (async () => {
      try {
        const ticket = await fetchTicket();
        if (cancelled) return;
        if (!ticket) {
          setStatus('unavailable');
          return;
        }
        const s = createSocket(ticket);
        socket = s;
        s.on('connect', () => {
          s.emit('subscribeToProfessional', { professionalId: referenceId });
        });
        s.on('subscriptionConfirmed', () => setStatus('live'));
        // Estados terminales: se cierra el socket para que una reconexion no vuelva a suscribir (y a
        // pisar `ended` con `forbidden` cuando el servicio ya se completo).
        s.on('subscriptionError', () => {
          setStatus('forbidden');
          s.close();
        });
        s.on('subscriptionRevoked', () => {
          setStatus('ended');
          s.close();
        });
        // Token inválido: el handshake falla con `connect_error` y mensaje `unauthorized` (antes era un
        // `disconnect` posterior). Se cierra para no reintentar con un token que no va a servir.
        s.on('connect_error', (error: Error) => {
          setStatus('unavailable');
          if (error?.message === 'unauthorized') s.close();
        });
        s.on('disconnect', (reason: string) => {
          // `io server disconnect`: el backend rechazo el JWT (ausente, invalido o de otro tipo).
          if (reason === 'io server disconnect') setStatus('unavailable');
        });
        s.on('exactLocationUpdated', (payload: ExactLocationPayload) => {
          if (
            numericId !== undefined &&
            Number(payload.professionalId) !== numericId
          ) {
            return;
          }
          setPosition(payload.location);
        });
      } catch {
        if (!cancelled) setStatus('unavailable');
      }
    })();

    return () => {
      cancelled = true;
      socket?.emit('unsubscribeFromProfessional', {
        professionalId: referenceId,
      });
      socket?.close();
    };
  }, [referenceId, numericId, createSocket]);

  return { status, position };
}
