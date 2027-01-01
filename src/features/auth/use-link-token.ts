'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * Token de un link de correo: se lee una vez, queda solo en memoria y se quita de la URL visible
 * para que no quede en el historial. Nunca se loguea ni se persiste.
 */
export function useLinkToken(): string | null {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [token] = useState(() => searchParams.get('token'));

  useEffect(() => {
    if (searchParams.has('token')) {
      router.replace(pathname, { scroll: false });
    }
  }, [pathname, router, searchParams]);

  return token;
}
