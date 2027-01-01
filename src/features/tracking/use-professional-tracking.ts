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
  ticket: string;
  url: string;
}

/** Subconjunto de `Socket` que usa el hook; permite inyectar un doble en los tests. */
export type TrackingSocket = Pick<Socket, 'on' | 'emit' | 'close'>;

export type SocketFactory = (ticket: Ticket) => TrackingSocket;

// Sin reconexión automática de socket.io: el ticket es de un solo uso y cada intento necesita uno nuevo.
const defaultFactory: SocketFactory = ({ ticket, url }) =>
  io(`${url}/locations`, {
    auth: { ticket },
    transports: ['websocket'],
    reconnection: false,
  });

const MAX_RECONNECTS = 3;
const RECONNECT_DELAY_MS = 1_000;
// Una suscripción que duró esto se considera estable y reinicia la cuenta de reintentos.
const STABLE_CONNECTION_MS = 30_000;

/** `denied`: sin sesión, no tiene sentido reintentar. `retry`: fallo transitorio. */
async function fetchTicket(): Promise<Ticket | 'denied' | 'retry'> {
  try {
    const response = await fetch('/api/realtime/ticket');
    if (response.status === 401) return 'denied';
    if (!response.ok) return 'retry';
    const body = (await response.json()) as Partial<Ticket>;
    return body.ticket && body.url
      ? { ticket: body.ticket, url: body.url }
      : 'retry';
  } catch {
    return 'retry';
  }
}

/** Los eventos de la sala llevan el `referenceId` del profesional al que se refieren. */
interface ProfessionalEvent {
  professionalReferenceId?: string;
}

interface ExactLocationPayload extends ProfessionalEvent {
  location: TrackingPosition;
}

/**
 * Seguimiento de la posicion EXACTA de un profesional por el WebSocket del backend. Solo recibe la sala
 * exacta si el backend autoriza la suscripcion (servicio activo del cliente, el propio profesional o
 * admin); al completarse el servicio el backend expulsa al suscriptor (`subscriptionRevoked`). Cuando la
 * sesion del socket vence (`sessionExpired`) o se corta el transporte, reconecta con un ticket nuevo.
 * Al cambiar `referenceId` el llamador debe remontar el componente (`key`) para reiniciar el estado.
 * El socket es un recurso de ciclo de vida del componente, no estado de servidor: por eso `useEffect`.
 */
export function useProfessionalTracking(
  referenceId: string | null,
  createSocket: SocketFactory = defaultFactory,
) {
  const [status, setStatus] = useState<TrackingStatus>('connecting');
  const [position, setPosition] = useState<TrackingPosition | null>(null);

  useEffect(() => {
    if (referenceId === null) return;
    let cancelled = false;
    let socket: TrackingSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let liveSince: number | null = null;

    const isTarget = (payload: ProfessionalEvent | undefined) =>
      payload?.professionalReferenceId?.toLowerCase() ===
      referenceId.toLowerCase();

    // Al soltar el socket, sus eventos pendientes dejan de tener efecto.
    const release = () => {
      const current = socket;
      socket = null;
      current?.close();
    };

    const stop = (next: TrackingStatus) => {
      release();
      setStatus(next);
    };

    const reconnect = (next: TrackingStatus) => {
      release();
      if (
        liveSince !== null &&
        Date.now() - liveSince >= STABLE_CONNECTION_MS
      ) {
        attempts = 0;
      }
      liveSince = null;
      if (attempts >= MAX_RECONNECTS) {
        setStatus('unavailable');
        return;
      }
      setStatus(next);
      timer = setTimeout(
        () => void open(),
        RECONNECT_DELAY_MS * 2 ** attempts++,
      );
    };

    const open = async () => {
      const ticket = await fetchTicket();
      if (cancelled) return;
      if (ticket === 'denied') return stop('unavailable');
      if (ticket === 'retry') return reconnect('unavailable');

      let s: TrackingSocket;
      try {
        s = createSocket(ticket);
      } catch {
        return stop('unavailable');
      }
      socket = s;
      const on = <T>(event: string, handler: (payload: T) => void) => {
        s.on(event, (payload: T) => {
          if (socket === s) handler(payload);
        });
      };

      on('connect', () => {
        s.emit('subscribeToProfessional', {
          professionalReferenceId: referenceId,
        });
      });
      on<ProfessionalEvent>('subscriptionConfirmed', (payload) => {
        if (!isTarget(payload)) return;
        liveSince = Date.now();
        setStatus('live');
      });
      // Estados terminales: se cierra el socket para que nada vuelva a pisarlos.
      on<ProfessionalEvent>('subscriptionError', (payload) => {
        if (isTarget(payload)) stop('forbidden');
      });
      on<ProfessionalEvent>('subscriptionRevoked', (payload) => {
        if (isTarget(payload)) stop('ended');
      });
      on<ExactLocationPayload>('exactLocationUpdated', (payload) => {
        if (isTarget(payload)) setPosition(payload.location);
      });
      on('sessionExpired', () => reconnect('connecting'));
      on<Error>('connect_error', (error) => {
        // `unauthorized` con un ticket recién emitido: reintentar no lo va a arreglar.
        if (error?.message === 'unauthorized') stop('unavailable');
        else reconnect('unavailable');
      });
      on<string>('disconnect', (reason) => {
        // Sin `sessionExpired` previo, un corte del servidor es un rechazo.
        if (reason === 'io server disconnect') stop('unavailable');
        else reconnect('connecting');
      });
    };

    void open();

    return () => {
      cancelled = true;
      clearTimeout(timer);
      socket?.emit('unsubscribeFromProfessional', {
        professionalReferenceId: referenceId,
      });
      release();
    };
  }, [referenceId, createSocket]);

  return { status, position };
}
