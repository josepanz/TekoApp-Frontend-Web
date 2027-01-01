// Doble de `next/navigation` con una URL en memoria: `router.replace/push` la actualizan y los
// componentes se re-renderizan. Uso: `vi.mock('next/navigation', () => import('@/test/navigation'))`.
import { useMemo, useSyncExternalStore } from 'react';
import { vi } from 'vitest';

let url = '/';
const listeners = new Set<() => void>();

export function setUrl(next: string) {
  url = next;
  listeners.forEach((listener) => listener());
}

export const currentUrl = () => url;

export const routerReplace = vi.fn(setUrl);
const router = { replace: routerReplace, push: setUrl, refresh: () => {} };

function useUrl() {
  const value = useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, currentUrl);
  return new URL(value, 'http://localhost');
}

export const useRouter = () => router;
export const usePathname = () => useUrl().pathname;

export function useSearchParams() {
  const { search } = useUrl();
  return useMemo(() => new URLSearchParams(search), [search]);
}
