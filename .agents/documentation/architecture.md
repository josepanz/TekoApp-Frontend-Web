# TekoApp-Frontend-Web — Arquitectura profunda

> Este documento contiene el razonamiento detrás de decisiones no obvias. `context.md` se mantiene
> corto (< 150 líneas) a propósito — el detalle vive acá y se referencia desde ahí.

## Por qué Next.js (App Router) y no un SPA React puro

El backend (`TekoApp-Backend`) tiene un auth flow con tres fricciones que necesitan resolverse en
un servidor, nunca en el browser:

1. El password se cifra RSA-OAEP con la clave pública del backend antes de loguear.
2. Las rutas previas a la sesión requieren identificar a la **aplicación** con un token
   `client_credentials` de guardian — el secreto que lo obtiene no puede vivir en JS del browser.
3. Las rutas protegidas del backend leen `Authorization: Bearer <token>`, pero el propio backend
   setea el token como cookie httpOnly — el browser no puede leer esa cookie para reenviarla como
   header.

Un SPA no tiene dónde ejecutar código server-side propio para resolver estos tres puntos sin
exponer secretos. Next.js con Route Handlers sí — de ahí la decisión, confirmada además por
research (BFF pattern es el estándar 2026 para este escenario, ver fuentes en la sesión de
scaffold inicial).

## El proxy BFF genérico (`app/api/backend/[...path]/route.ts`)

En vez de escribir un route handler por cada endpoint del backend (decenas), hay **uno solo**,
dinámico, que:

1. Toma `request.method`, `request.body`, `request.nextUrl.search` y los reenvía a
   `${BACKEND_API_URL}/${path.join('/')}` (URL real, solo en env var server-only).
2. Reenvía el header `Cookie` del browser tal cual al backend — así `refresh-token` (que el
   backend lee de cookie) sigue funcionando sin lógica especial.
3. Además, lee el valor de la cookie `accessToken` de la request entrante y lo agrega como header
   `Authorization: Bearer <valor>` en la request saliente — esto puentea la inconsistencia
   Bearer-vs-Cookie del backend, invisible para el browser y sin tocar código del backend.
4. Lee los headers `Set-Cookie` de la respuesta del backend y los reenvía tal cual al browser.
5. En las rutas previas a la sesión pone `Authorization: Bearer <token de cliente>` en lugar del JWT del
   usuario. En las demás, cuando informa la IP del navegador, agrega el token en `X-Teko-Client-Token`.

Rutas previas a la sesión (`core/api-client/backend-paths.ts`), todas bajo `/auth/` salvo `onboarding`:
`captcha-config`, `login`, `login/mfa`, `create-password`, `change-expired-password`, `forgot-password`,
`nonce`, `public-key`, `refresh-token`, `logout`, `email/verify`, `email/send-verification`,
`email/send-create-password`, `email/send-password-reset` y `onboarding`.

## Token de cliente (`core/api-client/client-token.ts`)

- `POST {GUARDIAN_ISSUER}/oauth2/token` con Basic (id y secreto), `grant_type=client_credentials`, scope y
  audiencia. Se cachea en memoria hasta 30 s antes de vencer, con un solo pedido en curso.
- Si el backend rechaza el token (401 `CLIENT_UNAUTHORIZED`), se descarta y se reintenta una
  vez. Un 401 del usuario (credenciales, refresh vencido) nunca se reintenta.
- 403 `CLIENT_SCOPE_MISSING` y 503 `CLIENT_AUTH_UNAVAILABLE` se responden como 503 al navegador.
- Sin token, las rutas previas a la sesión responden 503. Las de usuario siguen, sin informar la IP.
- La IP sale en `X-Teko-Client-Ip`; el backend la acepta solo si el token trae `tekoapp:ip.forward`.

## Login (`app/api/auth/login/route.ts`) — ruta dedicada, no parte del proxy genérico

El cifrado RSA es una operación con estado (necesita la clave pública) y solo aplica a este único
endpoint — se mantiene como ruta dedicada en vez de meter un `if` especial dentro del proxy
genérico:

1. El browser manda `{ email, password }` en texto plano, por HTTPS, a **nuestro propio dominio**.
2. El route handler cifra `password` con `crypto.publicEncrypt` (RSA-OAEP-SHA256) usando
   `BACKEND_JWT_PUBLIC_KEY`, arma el `LoginUserDTO` (`{ email, encryptedPassword }`).
3. Llama al backend con el token de cliente.
4. Reenvía los `Set-Cookie` de la respuesta (accessToken + refreshToken) al browser tal cual.

## Verificación en dos pasos (MFA TOTP)

- Con MFA, `POST /auth/login` responde `{mfaRequired, mfaToken}`. El `mfaToken` **no llega al
  JavaScript**: el BFF lo guarda en la cookie `mfaChallenge` (httpOnly, Secure, SameSite=Strict,
  `Path=/api/auth/login/mfa`, 5 minutos) y al navegador solo le devuelve `{mfaRequired:true}`. Un
  XSS no puede llevarse el desafío. Ver `core/auth/mfa-challenge.ts`.
- `app/api/auth/login/mfa`: segundo paso. Toma el desafío de la cookie, entrega las cookies de sesión
  y responde `{login:true}` sin repetir tokens en el cuerpo.
- `app/api/auth/mfa/{enroll,disable}`: piden contraseña, así que se cifran en el servidor (mismo
  `{password, nonce}` del login) y siguen por el proxy con Bearer. El resto de `auth/mfa*` usa el
  proxy genérico.
- El secreto y los códigos de recuperación solo viven en memoria del componente; el QR se dibuja en
  el navegador (`qrcode.react`, SVG), sin terceros ni cambios de CSP.

## Logout (`app/api/auth/logout/route.ts`)

El backend no expone un endpoint de logout. Esta ruta simplemente responde con
`Set-Cookie: accessToken=; Max-Age=0` (e ídem refreshToken) desde el dominio del frontend —
suficiente dado que el access token expira en 15 minutos de cualquier forma.

## Realtime — el "ticket" de socket (`app/api/realtime/ticket/route.ts`)

El access token vive en una cookie httpOnly y no sale del servidor. Para abrir el socket del namespace
`/locations` el browser usa un ticket:

- `GET /api/realtime/ticket`, autenticado por la cookie de sesión, llama a `POST /realtime/ticket` del
  backend y devuelve `{ ticket, url }`. Propaga 401 y 429; cualquier otro fallo es 502. Respuesta
  `no-store`; ni el token ni el ticket se loguean.
- El ticket es de un solo uso y vida corta: se envía en `handshake.auth.ticket`, solo en memoria. Por eso
  `useProfessionalTracking` desactiva la reconexión automática de socket.io y pide un ticket nuevo en cada
  intento.
- `sessionExpired` o un corte del transporte: reconecta con espera creciente (1, 2 y 4 s). Tras 3
  intentos seguidos, o sin sesión, queda "No disponible". `connect_error: unauthorized` y un
  `io server disconnect` sin `sessionExpired` previo no se reintentan.
- La suscripción y todos los eventos identifican al profesional por `professionalReferenceId` (UUID); el
  hook descarta los de otro profesional. La Web no publica ubicación, así que `locationUpdateError` no se
  muestra.
- Si el access está por vencer, la ruta lo renueva antes de pedir el ticket (el socket hereda su
  vencimiento).

## Renovación del access token (`core/auth/refresh.ts`)

La cookie `accessToken` vence junto con el token. Si hay cookie `refreshToken`, el BFF renueva de forma
silenciosa cuando el access falta, vence en menos de 30 s o el backend responde 401: un solo
`POST /auth/refresh-token` (token de cliente + cookie) y un solo reintento. Los `Set-Cookie` del backend se
reenvían tal cual (mismos atributos que el login, incluida una posible rotación del refresh). Si el
refresh responde 401 se limpian ambas cookies; ante otro fallo se conservan.

- Lo usan el proxy genérico, la ruta del ticket y `proxy.ts` (navegación). Los Server Components no pueden
  escribir cookies, por eso la renovación de las páginas ocurre en `proxy.ts`.
- El proxy genérico guarda el body en memoria cuando hay refresh, para poder reintentar.
- El backend rota el refresh en cada renovación y revoca la sesión si se reusa uno viejo pasada la
  gracia de 30 s. Por eso `refreshSession` hace un solo vuelo por refresh token (clave SHA-256, memo de
  10 s, compartido en `globalThis` entre `proxy.ts` y los route handlers: ambos corren en Node) y las
  cookies rotadas se entregan también cuando la llamada posterior falla (502). El registro es por
  proceso: con varias instancias solo cubre la gracia del backend.
- Bajo `auth/` solo se renueva para `auth/scope` y `auth/me*`.
- Si aun así llega un 401 al navegador, `QueryProvider` redirige a `/login?from=<ruta>`.

## Riesgos conocidos del backend (documentados, no arreglados desde acá)

Hallazgos del mapeo de API (agente Explore, sesión de scaffold inicial) que el equipo de backend
debería revisar en algún momento — **no se tocan desde este repo**:

- `analytics` y `tracking` (controllers) no tienen ningún guard — son públicos. Se consumen tal
  cual por ahora (el dashboard de overview los usa) pero es una señal a confirmar con backend.
- El `LocationsGateway` verifica el JWT del socket con una configuración de `JwtModule` que parece
  usar un secreto simétrico distinto del par RS256 usado por los access tokens REST — si el
  handshake de socket falla en la práctica, es la primera hipótesis a revisar (no un bug de este
  frontend).
- ~~Versionado de rutas inconsistente en el backend~~ — **corregido 2026-09-07**: el backend
  setea `defaultVersion: '1'` en `app.enableVersioning()` (`main.ts`), así que TODA ruta vive bajo
  `/api/v1/*` ahora, tenga o no `@Version('1')` propio el controller. `resolveBackendPath()`
  (`core/api-client/backend-paths.ts`) prefija `v1/` incondicionalmente a cualquier path — punto
  único de inyección para el proxy BFF genérico y las rutas dedicadas de auth (`login`, `register`,
  `session`). Ya no hace falta tocar nada acá si el backend versiona un dominio nuevo.
- `prisma/seed.ts` del backend (antes de esta sesión, completamente vacío) solo siembra el
  `ApiClientCredential` del cliente "tekoapp-web" — **no siembra tablas de referencia** (tipos de
  documento, niveles de acceso, etc.). Se confirmó end-to-end: `POST /onboarding` a través del
  proxy BFF llega correctamente al backend (autenticación de cliente + cifrado RSA + routing todo funcionan),
  pero `UsersDBService.create()` falla con "Foreign key constraint violated" porque esas tablas de
  referencia están vacías. Crear un usuario de prueba real requiere que el equipo de backend
  siembre esos datos — está fuera del alcance de este repo.

## Notificaciones push (decisión 2026-08-02, no implementada todavía)

Hoy las notificaciones son 100% in-app (`GET /notifications`, sin push ni tiempo real). Decisión
tomada para cuando se implemente: **Web Push (VAPID)** acá, **Firebase Cloud Messaging** en
`TekoApp-Mobile` — mismo backend de notificaciones para los tres canales (in-app ya existente +
los dos nuevos). El razonamiento completo, el estado actual verificado línea por línea, y el
backlog de implementación (Service Worker, opt-in en `/perfil`, endpoints de suscripción, etc.)
están documentados en `TekoApp-Backend/.agents/documentation/notifications-push-architecture.md`
— léase ahí antes de empezar a construir este canal en cualquiera de los 3 repos.

## Permisos

El JWT del backend trae `permissions: string[]` y `roles: string[]` planos (no objetos anidados),
a diferencia de la respuesta más rica de `GET /auth/scope`. `core/auth/permissions.ts` espeja el
enum `PERMISSIONS` del backend (`src/common/enum/permissions.enum.ts` en `TekoApp-Backend`) — sin
codegen automático para esto todavía; si el backend agrega un permiso, hay que copiarlo a mano acá.

## Rutas de staff y 403

Las pantallas de `app/admin` consumen `/api/backend/admin/*` (el proxy genérico no distingue prefijos; la
autorización la decide el backend). Un 403 no dispara renovación ni redirección: solo el 401 significa
sesión vencida (`core/auth/refresh.ts`, `core/providers/query-provider.tsx`).
