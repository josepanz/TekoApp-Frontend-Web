'use client';

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/core/api-client/errors';

// Páginas donde un 401 es parte del flujo (credenciales, links de correo): no se redirige.
function isPublicPage(pathname: string): boolean {
  return (
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/auth/')
  );
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const t = useTranslations('pages');
  const [queryClient] = useState(() => {
    // 429: aviso global con el tiempo de espera (`retryAfter`) en vez de un fallo silencioso.
    const notifyRateLimit = (error: unknown) => {
      if (error instanceof ApiError && error.status === 429) {
        toast.error(t('rateLimited', { seconds: error.retryAfter ?? 60 }), {
          id: 'rate-limited',
        });
      }
    };
    // 401: la sesión ya no se pudo renovar. Carga completa (descarta la caché) y una sola vez.
    let redirected = false;
    const handleError = (error: unknown) => {
      notifyRateLimit(error);
      if (!(error instanceof ApiError) || error.status !== 401) return;
      const { pathname } = window.location;
      if (redirected || isPublicPage(pathname)) return;
      redirected = true;
      // Navegación dura a propósito: el router conservaría la caché de la sesión vencida.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/login?from=${encodeURIComponent(pathname)}`);
    };
    return new QueryClient({
      queryCache: new QueryCache({ onError: handleError }),
      mutationCache: new MutationCache({ onError: handleError }),
      defaultOptions: {
        queries: {
          staleTime: 30_000,
          retry: 1,
          // 403: se propaga al error boundary (`app/error.tsx`), que muestra "sin acceso".
          throwOnError: (error) =>
            error instanceof ApiError && error.status === 403,
        },
      },
    });
  });

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
