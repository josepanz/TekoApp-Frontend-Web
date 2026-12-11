import { useSyncExternalStore } from 'react';

// `true` en SSR y en el primer render (desktop): la tabla clásica es el default, y la lista de
// tarjetas entra tras la hidratación si el viewport es angosto. Sin `matchMedia` (jsdom) queda en `true`.
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window === 'undefined' || !window.matchMedia) {
        return () => {};
      }
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () =>
      typeof window === 'undefined' || !window.matchMedia
        ? true
        : window.matchMedia(query).matches,
    () => true,
  );
}
