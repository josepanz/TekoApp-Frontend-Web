/**
 * Helpers de la ola W4 (M8 seguimiento por WebSocket, M9 cumplimiento) para los specs `e2e/real/w4-*`.
 * Todo contra el stack e2e LOCAL del backend (socket.io en `localhost:3100`, namespace `/locations`).
 */
import { expect, type APIRequestContext } from '@playwright/test';
import { io, type Socket } from 'socket.io-client';
import { BACKEND_API_URL } from '../support';

export const SOCKET_URL = `${new URL(BACKEND_API_URL).origin}/locations`;

/** Credencial del handshake: ticket de un solo uso (Web) o token (Mobile). */
export type SocketAuth = { ticket?: string; token?: string };

/** Ticket nuevo, igual que lo obtiene el browser. Sirve para UNA sola conexión. */
export async function ticketAuth(ctx: APIRequestContext): Promise<SocketAuth> {
  const res = await ctx.get('/api/realtime/ticket');
  expect(res.status(), 'ticket').toBe(200);
  return { ticket: ((await res.json()) as { ticket: string }).ticket };
}

/** El gateway limita la frecuencia de `updateLocation` (3 s por defecto): espera antes de emitir. */
export async function emitLocation(
  probe: Probe,
  latitude: number,
  longitude: number,
): Promise<void> {
  await quiet(3_100);
  probe.socket.emit('updateLocation', { location: { latitude, longitude } });
}

export interface Probe {
  socket: Socket;
  events: { name: string; payload: unknown }[];
  /** Espera un evento (que cumpla `pred`) o falla a los `ms`. */
  waitFor(
    name: string,
    pred?: (payload: unknown) => boolean,
    ms?: number,
  ): Promise<unknown>;
  has(name: string): boolean;
  close(): void;
}

/** Abre un socket al namespace `/locations` registrando TODOS los eventos recibidos. */
export function openProbe(auth: SocketAuth = {}): Probe {
  const socket = io(SOCKET_URL, {
    auth,
    transports: ['websocket'],
    reconnection: false,
  });
  const events: Probe['events'] = [];
  socket.onAny((name: string, payload: unknown) =>
    events.push({ name, payload }),
  );
  socket.on('connect', () => events.push({ name: 'connect', payload: null }));
  socket.on('disconnect', (reason: string) =>
    events.push({ name: 'disconnect', payload: reason }),
  );
  socket.on('connect_error', (err: Error) =>
    events.push({ name: 'connect_error', payload: err.message }),
  );
  const waitFor: Probe['waitFor'] = (name, pred = () => true, ms = 8_000) =>
    new Promise((resolve, reject) => {
      const started = Date.now();
      const tick = () => {
        const hit = events.find((e) => e.name === name && pred(e.payload));
        if (hit) return resolve(hit.payload);
        if (Date.now() - started > ms)
          return reject(
            new Error(
              `No llego "${name}" en ${ms} ms; recibidos: ${events.map((e) => `${e.name}:${JSON.stringify(e.payload)}`).join(' | ')}`,
            ),
          );
        setTimeout(tick, 50);
      };
      tick();
    });
  return {
    socket,
    events,
    waitFor,
    has: (name) => events.some((e) => e.name === name),
    close: () => {
      socket.close();
    },
  };
}

/** Pausa corta para afirmar que algo NO llega. */
export const quiet = (ms = 1_500) => new Promise((r) => setTimeout(r, ms));

/** Contexto API SIN sesion contra el BFF (para probar el 401). */
export async function pwRequestAnon(
  baseURL: string,
): Promise<APIRequestContext> {
  const { request } = await import('@playwright/test');
  return request.newContext({ baseURL });
}

/** Acepta por API el aviso de responsabilidad por contenido (`USER_CONTENT_LIABILITY_DISCLAIMER`), si está pendiente. */
export async function acceptContentLiability(
  ctx: APIRequestContext,
): Promise<void> {
  const pending = (await (
    await ctx.get('/api/backend/legal/consents/pending')
  ).json()) as {
    data?: { referenceId: string; documentType: string }[];
  };
  for (const v of (pending.data ?? []).filter(
    (x) => x.documentType === 'USER_CONTENT_LIABILITY_DISCLAIMER',
  )) {
    await ctx.post(`/api/backend/legal/consents/${v.referenceId}/accept`);
  }
}
