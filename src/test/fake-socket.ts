import { act } from '@testing-library/react';
import { vi } from 'vitest';
import type { TrackingSocket } from '@/features/tracking/use-professional-tracking';

/** Doble de socket.io: `fire` dispara el handler registrado (si el hook escucha ese evento). */
export function fakeSocket() {
  const handlers = new Map<string, (...args: unknown[]) => void>();
  const emit = vi.fn();
  const close = vi.fn();
  const socket = {
    on: (event: string, handler: (...args: unknown[]) => void) => {
      handlers.set(event, handler);
      return socket;
    },
    emit,
    close,
  } as unknown as TrackingSocket;
  const fire = (event: string, ...args: unknown[]) =>
    act(async () => handlers.get(event)?.(...args));
  return { socket, emit, close, fire };
}

export type FakeSocket = ReturnType<typeof fakeSocket>;
