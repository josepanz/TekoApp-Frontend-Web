# CP-MFA — Verificación en dos pasos (TOTP)

AUTH-1 slice 6. Contrato: `TekoApp-Backend` (`/auth/login/mfa`, `/auth/mfa*`). Formato según `openspec/ecosystem/qa-doc-standard.md` §2.

### CP-WEB-MFA-001 — El primer paso guarda el desafío sin exponerlo ni abrir sesión

| Campo              | Contenido                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-001                                                                                                                                 |
| Título             | El primer paso guarda el desafío sin exponerlo ni abrir sesión                                                                                 |
| Tipo / Nivel       | unitaria                                                                                                                                       |
| Prioridad          | P0                                                                                                                                             |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                                 |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                                   |
| Pasos              | 1. El backend responde `mfaRequired` al login.                                                                                                 |
| Resultado esperado | Respuesta `{mfaRequired:true}`; solo la cookie `mfaChallenge` (httpOnly, Secure, SameSite=Strict, 5 min).                                      |
| Automatizado en    | `src/app/api/auth/login/route.test.ts` — `CP-WEB-MFA-001 con MFA pendiente guarda el desafío en cookie httpOnly y no lo expone ni abre sesión` |

### CP-WEB-MFA-002 — El segundo paso usa el desafío de la cookie y no repite tokens

| Campo              | Contenido                                                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-002                                                                                                                                       |
| Título             | El segundo paso usa el desafío de la cookie y no repite tokens                                                                                       |
| Tipo / Nivel       | unitaria                                                                                                                                             |
| Prioridad          | P0                                                                                                                                                   |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                                       |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                                         |
| Pasos              | 1. Enviar un código con la cookie presente.                                                                                                          |
| Resultado esperado | Llama a `v1/auth/login/mfa` con el token de cliente; entrega las cookies, cuerpo `{login:true}` y borra el desafío.                                  |
| Automatizado en    | `src/app/api/auth/login/mfa/route.test.ts` — `manda el desafío de la cookie con token de cliente y entrega las cookies de sesión sin repetir tokens` |

### CP-WEB-MFA-003 — Sin desafío responde MFA_CHALLENGE_EXPIRED

| Campo              | Contenido                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-003                                                                                                            |
| Título             | Sin desafío responde MFA_CHALLENGE_EXPIRED                                                                                |
| Tipo / Nivel       | unitaria                                                                                                                  |
| Prioridad          | P0                                                                                                                        |
| Trazabilidad       | AUTH-1 slice 6                                                                                                            |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                              |
| Pasos              | 1. Enviar un código sin la cookie.                                                                                        |
| Resultado esperado | 401 `MFA_CHALLENGE_EXPIRED` sin llamada al backend.                                                                       |
| Automatizado en    | `src/app/api/auth/login/mfa/route.test.ts` — `sin cookie de desafío responde MFA_CHALLENGE_EXPIRED sin llamar al backend` |

### CP-WEB-MFA-004 — La cookie se conserva ante un código inválido

| Campo              | Contenido                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| ID                 | CP-WEB-MFA-004                                                                                                           |
| Título             | La cookie se conserva ante un código inválido                                                                            |
| Tipo / Nivel       | unitaria                                                                                                                 |
| Prioridad          | P1                                                                                                                       |
| Trazabilidad       | AUTH-1 slice 6                                                                                                           |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                             |
| Pasos              | 1. Provocar ambos errores.                                                                                               |
| Resultado esperado | Solo `MFA_CHALLENGE_EXPIRED` borra la cookie.                                                                            |
| Automatizado en    | `src/app/api/auth/login/mfa/route.test.ts` — `borra la cookie solo cuando el desafío venció, no ante un código inválido` |

### CP-WEB-MFA-005 — Exige exactamente un segundo factor y tolera el backend caído

| Campo              | Contenido                                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-005                                                                                                                                     |
| Título             | Exige exactamente un segundo factor y tolera el backend caído                                                                                      |
| Tipo / Nivel       | unitaria                                                                                                                                           |
| Prioridad          | P1                                                                                                                                                 |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                                     |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                                       |
| Pasos              | 1. Enviar cuerpos inválidos; cortar la red.                                                                                                        |
| Resultado esperado | 400 sin llamar al backend; 502.                                                                                                                    |
| Automatizado en    | `src/app/api/auth/login/mfa/route.test.ts` — `rechaza con 400 si no llega exactamente un segundo factor: %o`, `ante un backend caído responde 502` |

### CP-WEB-MFA-006 — Alta y baja cifran la contraseña como el login

| Campo              | Contenido                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-006                                                                                                                |
| Título             | Alta y baja cifran la contraseña como el login                                                                                |
| Tipo / Nivel       | unitaria                                                                                                                      |
| Prioridad          | P0                                                                                                                            |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                  |
| Pasos              | 1. Desactivar con contraseña y código.                                                                                        |
| Resultado esperado | El backend recibe `{password, nonce}` cifrado y el Bearer de la sesión.                                                       |
| Automatizado en    | `src/core/auth/mfa-password-forward.test.ts` — `cifra contraseña y nonce como en el login y llama con el Bearer de la sesión` |

### CP-WEB-MFA-007 — Alta y baja validan la entrada y el nonce

| Campo              | Contenido                                                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-007                                                                                                                                      |
| Título             | Alta y baja validan la entrada y el nonce                                                                                                           |
| Tipo / Nivel       | unitaria                                                                                                                                            |
| Prioridad          | P1                                                                                                                                                  |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                                      |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                                        |
| Pasos              | 1. Cuerpo incompleto; falla del nonce.                                                                                                              |
| Resultado esperado | 400 y 502.                                                                                                                                          |
| Automatizado en    | `src/core/auth/mfa-password-forward.test.ts` — `rechaza con 400 un cuerpo sin segundo factor al desactivar`, `si no consigue el nonce responde 502` |

### CP-WEB-MFA-010 — Pide el código tras la contraseña

| Campo              | Contenido                                                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-010                                                                                                                                                |
| Título             | Pide el código tras la contraseña                                                                                                                             |
| Tipo / Nivel       | unitaria                                                                                                                                                      |
| Prioridad          | P0                                                                                                                                                            |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                                                |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                                                  |
| Pasos              | 1. Ingresar con una cuenta con MFA.                                                                                                                           |
| Resultado esperado | Campo `one-time-code` numérico; valida 6 dígitos; navega solo tras verificar.                                                                                 |
| Automatizado en    | `src/features/auth/components/login-form-mfa.test.tsx` — `pide un código numérico y no navega hasta verificarlo`, `valida que sean 6 dígitos antes de enviar` |

### CP-WEB-MFA-011 — Permite el código de recuperación y volver

| Campo              | Contenido                                                                                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-011                                                                                                                                |
| Título             | Permite el código de recuperación y volver                                                                                                    |
| Tipo / Nivel       | unitaria                                                                                                                                      |
| Prioridad          | P0                                                                                                                                            |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                                |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                                  |
| Pasos              | 1. Alternar de método; volver.                                                                                                                |
| Resultado esperado | Envía `recoveryCode`; vuelve al formulario.                                                                                                   |
| Automatizado en    | `src/features/auth/components/login-form-mfa.test.tsx` — `permite entrar con un código de recuperación`, `permite volver al inicio de sesión` |

### CP-WEB-MFA-012 — Explica los errores del segundo paso

| Campo              | Contenido                                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-012                                                                                |
| Título             | Explica los errores del segundo paso                                                          |
| Tipo / Nivel       | unitaria                                                                                      |
| Prioridad          | P1                                                                                            |
| Trazabilidad       | AUTH-1 slice 6                                                                                |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                  |
| Pasos              | 1. 401 inválido, 503, bloqueo 429 y límite 429.                                               |
| Resultado esperado | Aviso arriba del formulario; no navega.                                                       |
| Automatizado en    | `src/features/auth/components/login-form-mfa.test.tsx` — `ante %i %s muestra el aviso arriba` |

### CP-WEB-MFA-013 — Con el desafío vencido vuelve a la contraseña

| Campo              | Contenido                                                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-013                                                                                                              |
| Título             | Con el desafío vencido vuelve a la contraseña                                                                               |
| Tipo / Nivel       | unitaria                                                                                                                    |
| Prioridad          | P0                                                                                                                          |
| Trazabilidad       | AUTH-1 slice 6                                                                                                              |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                |
| Pasos              | 1. El backend responde `MFA_CHALLENGE_EXPIRED`.                                                                             |
| Resultado esperado | Paso de contraseña vacía, con aviso y el email conservado.                                                                  |
| Automatizado en    | `src/features/auth/components/login-form-mfa.test.tsx` — `con el desafío vencido vuelve a la contraseña, vacía y con aviso` |

### CP-WEB-MFA-014 — Alta completa con códigos mostrados una vez

| Campo              | Contenido                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-014                                                                                                                                 |
| Título             | Alta completa con códigos mostrados una vez                                                                                                    |
| Tipo / Nivel       | unitaria                                                                                                                                       |
| Prioridad          | P0                                                                                                                                             |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                                 |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                                   |
| Pasos              | 1. Contraseña, código y confirmación.                                                                                                          |
| Resultado esperado | "Listo" exige la casilla; nada sensible queda en la caché.                                                                                     |
| Automatizado en    | `src/features/mfa/components/mfa-settings.test.tsx` — `activa: QR y clave, código, y códigos de recuperación hasta confirmar que se guardaron` |

### CP-WEB-MFA-015 — Copia los códigos

| Campo              | Contenido                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-015                                                                            |
| Título             | Copia los códigos                                                                         |
| Tipo / Nivel       | unitaria                                                                                  |
| Prioridad          | P2                                                                                        |
| Trazabilidad       | AUTH-1 slice 6                                                                            |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                              |
| Pasos              | 1. Pulsar "Copiar".                                                                       |
| Resultado esperado | El portapapeles tiene los códigos, uno por línea.                                         |
| Automatizado en    | `src/features/mfa/components/mfa-settings.test.tsx` — `copia los códigos al portapapeles` |

### CP-WEB-MFA-016 — Explica los errores del alta

| Campo              | Contenido                                                                                                                          |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-016                                                                                                                     |
| Título             | Explica los errores del alta                                                                                                       |
| Tipo / Nivel       | unitaria                                                                                                                           |
| Prioridad          | P1                                                                                                                                 |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                     |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                       |
| Pasos              | 1. Credenciales malas, 503 y 429.                                                                                                  |
| Resultado esperado | Mensaje específico; con 429 los minutos de espera.                                                                                 |
| Automatizado en    | `src/features/mfa/components/mfa-settings.test.tsx` — `al activar, %s se explica arriba`, `con 429 indica cuántos minutos esperar` |

### CP-WEB-MFA-017 — Un alta vencida se reinicia

| Campo              | Contenido                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| ID                 | CP-WEB-MFA-017                                                                                         |
| Título             | Un alta vencida se reinicia                                                                            |
| Tipo / Nivel       | unitaria                                                                                               |
| Prioridad          | P1                                                                                                     |
| Trazabilidad       | AUTH-1 slice 6                                                                                         |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                           |
| Pasos              | 1. Confirmar con `MFA_NOT_PENDING`.                                                                    |
| Resultado esperado | Vuelve a pedir la contraseña.                                                                          |
| Automatizado en    | `src/features/mfa/components/mfa-settings.test.tsx` — `si el alta venció vuelve a pedir la contraseña` |

### CP-WEB-MFA-018 — Desactiva y regenera códigos

| Campo              | Contenido                                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-018                                                                                                                                             |
| Título             | Desactiva y regenera códigos                                                                                                                               |
| Tipo / Nivel       | unitaria                                                                                                                                                   |
| Prioridad          | P1                                                                                                                                                         |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                                             |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                                                                               |
| Pasos              | 1. Desactivar; regenerar.                                                                                                                                  |
| Resultado esperado | Estado actualizado; lista de códigos nuevos.                                                                                                               |
| Automatizado en    | `src/features/mfa/components/mfa-settings.test.tsx` — `desactiva con contraseña y código de recuperación`, `genera códigos nuevos con el código de la app` |

### CP-WEB-MFA-019 — La carga fallida se reintenta

| Campo              | Contenido                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-019                                                                               |
| Título             | La carga fallida se reintenta                                                                |
| Tipo / Nivel       | unitaria                                                                                     |
| Prioridad          | P2                                                                                           |
| Trazabilidad       | AUTH-1 slice 6                                                                               |
| Precondiciones     | Vitest; MSW o `fetch` mockeado, sin backend.                                                 |
| Pasos              | 1. Falla el estado y se reintenta.                                                           |
| Resultado esperado | Muestra el estado.                                                                           |
| Automatizado en    | `src/features/mfa/components/mfa-settings.test.tsx` — `si falla la carga permite reintentar` |

### CP-WEB-MFA-020 — Login en dos pasos de punta a punta

| Campo              | Contenido                                                                          |
| ------------------ | ---------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-020                                                                     |
| Título             | Login en dos pasos de punta a punta                                                |
| Tipo / Nivel       | e2e                                                                                |
| Prioridad          | P0                                                                                 |
| Trazabilidad       | AUTH-1 slice 6                                                                     |
| Precondiciones     | fake-backend + build de Next.                                                      |
| Pasos              | 1. Código malo y luego bueno.                                                      |
| Resultado esperado | Sin sesión ni desafío accesible por JS antes de verificar; entra.                  |
| Automatizado en    | `e2e/mfa.spec.ts` — `pide el código, avisa si es inválido y entra con el correcto` |

### CP-WEB-MFA-021 — Login con código de recuperación

| Campo              | Contenido                                                 |
| ------------------ | --------------------------------------------------------- |
| ID                 | CP-WEB-MFA-021                                            |
| Título             | Login con código de recuperación                          |
| Tipo / Nivel       | e2e                                                       |
| Prioridad          | P0                                                        |
| Trazabilidad       | AUTH-1 slice 6                                            |
| Precondiciones     | fake-backend + build de Next.                             |
| Pasos              | 1. Usar el código de recuperación.                        |
| Resultado esperado | Entra al panel.                                           |
| Automatizado en    | `e2e/mfa.spec.ts` — `entra con un código de recuperación` |

### CP-WEB-MFA-022 — Desafío vencido

| Campo              | Contenido                                                                 |
| ------------------ | ------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-022                                                            |
| Título             | Desafío vencido                                                           |
| Tipo / Nivel       | e2e                                                                       |
| Prioridad          | P0                                                                        |
| Trazabilidad       | AUTH-1 slice 6                                                            |
| Precondiciones     | fake-backend + build de Next.                                             |
| Pasos              | 1. Código que vence el desafío.                                           |
| Resultado esperado | Vuelve a la contraseña con aviso.                                         |
| Automatizado en    | `e2e/mfa.spec.ts` — `con el desafío vencido vuelve a pedir la contraseña` |

### CP-WEB-MFA-023 — Activar y desactivar desde el perfil

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-023                                                        |
| Título             | Activar y desactivar desde el perfil                                  |
| Tipo / Nivel       | e2e                                                                   |
| Prioridad          | P0                                                                    |
| Trazabilidad       | AUTH-1 slice 6                                                        |
| Precondiciones     | fake-backend + build de Next.                                         |
| Pasos              | 1. Perfil → Seguridad → activar, descargar, confirmar, desactivar.    |
| Resultado esperado | QR visible, 10 códigos descargables, estado final "Desactivada".      |
| Automatizado en    | `e2e/mfa.spec.ts` — `activa, muestra los códigos una vez y desactiva` |

### CP-WEB-MFA-040 — Capturas y accesibilidad de las pantallas nuevas

| Campo              | Contenido                                                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-MFA-040                                                                                                                            |
| Título             | Capturas y accesibilidad de las pantallas nuevas                                                                                          |
| Tipo / Nivel       | e2e visual                                                                                                                                |
| Prioridad          | P2                                                                                                                                        |
| Trazabilidad       | AUTH-1 slice 6                                                                                                                            |
| Precondiciones     | fake-backend `FAKE_SEED=visual`, baselines Windows/Chromium.                                                                              |
| Pasos              | 1. Correr `pnpm test:visual`.                                                                                                             |
| Resultado esperado | Sin diferencias ni violaciones serias de axe en claro/oscuro, móvil/escritorio.                                                           |
| Automatizado en    | `e2e/visual/screens.ts` — `login-mfa`, `perfil-seguridad`, `perfil-seguridad-activada`, `perfil-seguridad-qr`, `perfil-seguridad-codigos` |
