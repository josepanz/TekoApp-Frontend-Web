import { NextResponse, type NextRequest } from 'next/server';
import { isExpiring, refreshSession } from '@/core/auth/refresh';
import { contentSecurityPolicy } from '@/lib/security-headers';
import { logger } from '@/core/logging/logger';
import {
  resolveRequestId,
  REQUEST_ID_HEADER,
} from '@/core/logging/request-context';

// Next.js 16 renombró `middleware.ts` → `proxy.ts` (y la función `middleware()` → `proxy()`).
// Esto NO es el proxy BFF hacia el backend (eso vive en core/api-client/backend-proxy.ts) — acá
// solo se decide si vale la pena intentar renderizar una ruta protegida o mandar a /login. La
// verificación real de expiración/permisos del JWT la sigue haciendo el backend en cada request.
//
// Correlación: acá se resuelve el x-request-id y se propaga tanto a la request downstream (para
// que los Server Components lo puedan leer) como a la response. OJO: el `matcher` de abajo excluye
// `/api`, así que este middleware NO corre para los route handlers — cada uno bajo `app/api/**`
// resuelve su propio request-id con `resolveRequestId` (ver core/logging/request-context.ts).
const PUBLIC_PATHS = ['/login', '/register'];
// Links de correo: se abren con o sin sesión (nunca redirigen).
const LINK_PATH_PREFIX = '/auth/';
// Páginas informativas: se abren con o sin sesión (la de privacidad la enlaza el captcha).
const OPEN_PATHS = new Set(['/privacidad', '/privacidad/ejemplo']);

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const requestId = resolveRequestId(request.headers);
  const accessToken = request.cookies.get('accessToken')?.value;
  let hasSession = Boolean(accessToken);
  let setCookies: string[] = [];

  // La cookie del access vence junto con el token: se renueva acá, antes de renderizar, porque un
  // Server Component no puede escribir cookies.
  const refreshToken = request.cookies.get('refreshToken')?.value;
  if (refreshToken && (!accessToken || isExpiring(accessToken))) {
    const result = await refreshSession(refreshToken, request.headers);
    // Aun sin access nuevo puede haber cookies ya rotadas por el backend.
    setCookies = result.setCookies;
    if (result.kind === 'ok') {
      request.cookies.set('accessToken', result.accessToken);
      hasSession = true;
    } else if (result.kind === 'expired') {
      request.cookies.delete('accessToken');
      request.cookies.delete('refreshToken');
      hasSession = false;
    }
  }
  const isPublicPath = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

  const withRequestId = (response: NextResponse): NextResponse => {
    response.headers.set(REQUEST_ID_HEADER, requestId);
    for (const cookie of setCookies) {
      response.headers.append('set-cookie', cookie);
    }
    // CSP en modo bloqueo, armada por request: el origen del backend es una variable de runtime.
    response.headers.set(
      'Content-Security-Policy',
      contentSecurityPolicy({
        isDev: process.env.NODE_ENV !== 'production',
        backendOrigin: process.env.BACKEND_SOCKET_URL,
        extraImgSrc: process.env.CSP_EXTRA_IMG_SRC,
        gatewayOrigins: process.env.PAYMENT_GATEWAY_ORIGINS,
        // En todas las rutas: la navegación en el cliente conserva la CSP del primer documento.
        captchaOrigin: process.env.CAPTCHA_FRAME_ORIGIN,
        captchaProviderOrigins: process.env.CAPTCHA_PROVIDER_ORIGINS,
      }),
    );
    return response;
  };

  const isLinkPath = pathname.startsWith(LINK_PATH_PREFIX);

  const isOpenPath = isLinkPath || OPEN_PATHS.has(pathname);

  if (!hasSession && !isPublicPath && !isOpenPath) {
    logger.info('Ruta protegida sin sesión: redirigiendo a /login', {
      requestId,
      path: pathname,
    });
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return withRequestId(NextResponse.redirect(loginUrl));
  }

  // Con `from` se llegó a /login porque la sesión fue rechazada: no rebotar al home (haría un bucle
  // si la cookie del access sigue presente).
  if (hasSession && isPublicPath && !request.nextUrl.searchParams.has('from')) {
    return withRequestId(NextResponse.redirect(new URL('/', request.url)));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(REQUEST_ID_HEADER, requestId);
  return withRequestId(
    NextResponse.next({ request: { headers: requestHeaders } }),
  );
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
