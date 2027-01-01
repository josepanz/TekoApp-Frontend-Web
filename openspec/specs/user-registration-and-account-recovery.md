# Spec: Registro de usuarios y recuperación de cuenta (Web)

Backend: `TekoApp-Backend/openspec/specs/user-registration-and-account-emails.md` (leer primero —
ahí está el contrato completo de endpoints, DTOs, y el riesgo explícito de `GET /auth/user-verify`
requiriendo sesión activa).

## Implementado: pantallas de los links de correo (2026-12-27)

Reemplaza lo que esta spec dice sobre `user-verify`, rutas BFF y rutas de páginas de estos links.

| Página                              | Llamada                                                         |
| ----------------------------------- | --------------------------------------------------------------- |
| `/auth/verify-email/confirm?token=` | `POST /api/backend/auth/email/verify` (proxy, token de cliente) |
| `/auth/reset-password?token=`       | `POST /api/auth/reset-password` → `PUT /auth/forgot-password`   |
| `/auth/set-password?token=`         | `POST /api/auth/set-password` → `POST /auth/create-password`    |

- El token se lee una vez, se quita de la URL y vive solo en memoria; `/auth/*` responde con
  `Referrer-Policy: no-referrer` y se puede abrir con o sin sesión.
- Ante un 401 se ofrece pedir otro link; la confirmación es la misma exista o no la cuenta.
- `/auth/forgot-password` (enlazada desde el login) pide el link de recuperación.
- El login no distingue una cuenta sin contraseña (ver "Sin enumeración de cuentas").
- `types.generated.ts` se editó a mano para este contrato: regenerar con `pnpm generate:api-types`.

## Implementado: sin enumeración de cuentas (2026-12-30)

Reemplaza lo que esta spec dice sobre el resultado del registro, del login y de los pedidos de link.
Contrato del backend: `openspec/decisions.md` de TekoApp-Backend (AUTH-1).

- **Registro**: `POST /onboarding` responde 202 exista o no el correo. La pantalla reemplaza el
  formulario por "Revisá tu correo" (hay que confirmar antes de iniciar sesión; no hay auto-login)
  con un enlace al login; no hay 409 ni datos de la cuenta. Un 400
  (validación) o 429 se muestran en el formulario.
- **Login**: exige correo confirmado. Un 401 `INVALID_CREDENTIALS` muestra un único texto
  ("Credenciales inválidas. Si recién te registraste, confirmá tu correo: te reenviamos el enlace. Si
  tu cuenta todavía no tiene contraseña, te enviamos uno para crearla."). Los demás 401 solo
  llegan con la contraseña correcta y muestran el mensaje genérico sin ese aviso. El 429
  `ACCOUNT_TEMPORARILY_LOCKED` informa la espera. Se eliminó `requiredNewPassword`.
- **Pedidos de link** (`send-password-reset`, `send-verification`, `send-create-password`): el 202
  muestra la confirmación neutra; 400, 429 y 5xx se informan como error.
- `auth/verification-status` dejó de existir en el backend y en la lista de rutas del BFF.

## Objetivo

Hoy `src/app/(auth)/` solo tiene `login/` — no existe ninguna forma de que un usuario nuevo se
registre, verifique su email, o recupere su contraseña desde el portal web. El backend ya expone
todo lo necesario (`POST /onboarding`, `PUT /auth/forgot-password`, `GET /auth/user-verify`, etc.)
— esta spec agrega las pantallas y rutas BFF que faltan, siguiendo el mismo patrón ya usado por
`login` (cifrado RSA-OAEP server-side antes de pegarle al backend real).

## Alcance

**Incluye**: página de registro, página de "olvidé mi contraseña" (pide email), página de
confirmación de reseteo (nueva contraseña + token del link del email), página de confirmación de
verificación de email (consume el link del email de bienvenida), enlaces cruzados desde `login`
("¿No tenés cuenta?" / "¿Olvidaste tu contraseña?").

**No incluye**: ningún cambio al contrato del backend (spec de backend documenta lo ya existente,
sin cambios salvo lo que ahí se liste); no incluye onboarding de profesional (ya existe, fuera de
alcance — esto es solo alta de `Users`).

## Rutas nuevas (BFF — mismo patrón que `src/app/api/auth/login/route.ts`)

Todas viven en `src/app/api/auth/*`, nunca llaman al backend directo desde el browser — mismo
principio que el resto del repo (`core/api-client` → `/api/backend/*`, o una ruta BFF dedicada
cuando hace falta cifrado RSA-OAEP pre-login, como ya hace `login`).

| Ruta BFF                                 | Backend real                           | Qué hace                                                                                                                |
| ---------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `POST /api/auth/register`                | `POST /onboarding`                     | Cifra `password`/`confirmPassword` con RSA-OAEP (clave pública del backend, mismo helper que `login`) antes de reenviar |
| `POST /api/auth/forgot-password/request` | `POST /auth/email/send-password-reset` | Dispara el email — token de cliente agregado server-side                                                                |
| `POST /api/auth/forgot-password/confirm` | `PUT /auth/forgot-password`            | Cifra la nueva contraseña con RSA-OAEP antes de reenviar `{token, encryptedNewPassword, encryptedConfirmPassword}`      |
| `POST /api/auth/verify-email`            | `GET /auth/user-verify`                | Ver riesgo explícito abajo — este endpoint exige `Bearer` (sesión activa), no un token de query suelto                  |

## Páginas nuevas (`src/app/(auth)/`)

- `register/page.tsx` — form (nombre, apellido, email, teléfono, password, confirmar password,
  checkbox `acceptTerms`) vía `react-hook-form` + `zod`. `acceptTerms` es el mismo campo que ya
  exige `POST /onboarding` — no un checkbox decorativo. Tras éxito: mensaje "revisá tu correo para
  verificar tu cuenta", sin auto-login (a confirmar contra el hallazgo del backend sobre sesión).
- `forgot-password/page.tsx` — pide email, llama `forgot-password/request`, mensaje genérico
  ("si el email existe, te llegó un correo") — nunca confirmar/negar si el email existe
  (enumeración de usuarios).
- `reset-password/page.tsx` — **ruta exacta que el email de recuperación ya asume**
  (`/auth/reset-password?token=...&email=...`, ver spec de backend) — lee `token`/`email` de la
  URL, form de nueva contraseña + confirmar, llama `forgot-password/confirm`.
- `verify-email/confirm/page.tsx` — **ruta exacta que el email de verificación ya asume**
  (`/auth/verify-email/confirm?email=...&token=...`) — ver riesgo explícito abajo antes de
  implementar, el diseño de esta pantalla depende de si hace falta sesión activa o no.
- `login/page.tsx` (existente) — agregar 2 links: "¿No tenés cuenta? Registrate" →
  `/auth/register`, "¿Olvidaste tu contraseña?" → `/auth/forgot-password`.

## Riesgo explícito a resolver ANTES de implementar `verify-email/confirm`

El backend (`GET /auth/user-verify`) usa `JwtAuthGuard` — exige sesión activa. Si el registro NO
deja al usuario logueado, esta pantalla no puede funcionar como un link de email típico (clickeado
en cualquier momento, desde cualquier dispositivo/browser, sin sesión). Antes de implementar esta
pantalla: confirmar con el equipo de backend (o el checkpoint de `TekoApp-Backend`
`openspec/changes/0007-*.md`) si esto ya se resolvió ahí — si no, esta pantalla debe manejar el
caso "sin sesión" mostrando "iniciá sesión primero y volvé a intentar", nunca fallar en silencio.

## Fuera de alcance de esta spec

Preferencias de notificación por email (backlog futuro), onboarding de profesional (ya existe).

## Riesgos / límites explícitos

- Mismo cifrado RSA-OAEP que `login` — reusar el helper server-side existente, no reimplementar.
- Enumeración de usuarios: `forgot-password/request` y `register` nunca deben revelar si un email
  ya existe en la respuesta (mensaje genérico en ambos casos).
