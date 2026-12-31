# CP-CAP — Captcha en las pantallas públicas de cuenta

AUTH-1 slice 5. Spec: `openspec/specs/auth-captcha.md`. Formato según `openspec/ecosystem/qa-doc-standard.md` §2.
Precondiciones comunes: unitarios con Vitest + jsdom + MSW; e2e con el fake-backend y widget simulado (nunca el
servidor de captcha real).

### CP-WEB-CAP-001 — Con el captcha apagado no hay widget ni cabecera

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-001                                                        |
| Título             | Con el captcha apagado no hay widget ni cabecera                      |
| Tipo / Nivel       | unitaria                                                              |
| Prioridad          | P0                                                                    |
| Trazabilidad       | AUTH-1 slice 5                                                        |
| Precondiciones     | Las comunes                                                           |
| Pasos              | 1. Enviar el login con `mode: off`.                                   |
| Datos de prueba    | Credenciales ficticias                                                |
| Resultado esperado | Sin widget y sin `X-Captcha-Token`.                                   |
| Automatizado en    | `src/features/auth/captcha/captcha-forms.test.tsx` — `CP-WEB-CAP-001` |

### CP-WEB-CAP-002 — El login usa un token nuevo en cada intento

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-002                                                        |
| Título             | El login usa un token nuevo en cada intento                           |
| Tipo / Nivel       | unitaria                                                              |
| Prioridad          | P0                                                                    |
| Trazabilidad       | AUTH-1 slice 5                                                        |
| Precondiciones     | Las comunes                                                           |
| Pasos              | 1. Enviar dos veces el login con error 401.                           |
| Datos de prueba    | Widget simulado                                                       |
| Resultado esperado | Dos tokens distintos.                                                 |
| Automatizado en    | `src/features/auth/captcha/captcha-forms.test.tsx` — `CP-WEB-CAP-002` |

### CP-WEB-CAP-003 — El login explica `CAPTCHA_REQUIRED` y `CAPTCHA_UNAVAILABLE`

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-003                                                        |
| Título             | El login explica `CAPTCHA_REQUIRED` y `CAPTCHA_UNAVAILABLE`           |
| Tipo / Nivel       | unitaria                                                              |
| Prioridad          | P0                                                                    |
| Trazabilidad       | AUTH-1 slice 5                                                        |
| Precondiciones     | Las comunes                                                           |
| Pasos              | 1. Responder 403 y 503 al login.                                      |
| Datos de prueba    | Envelope de error del backend                                         |
| Resultado esperado | Mensaje propio y widget reiniciado.                                   |
| Automatizado en    | `src/features/auth/captcha/captcha-forms.test.tsx` — `CP-WEB-CAP-003` |

### CP-WEB-CAP-004 — El registro envía el token y traduce el error

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-004                                                        |
| Título             | El registro envía el token y traduce el error                         |
| Tipo / Nivel       | unitaria                                                              |
| Prioridad          | P0                                                                    |
| Trazabilidad       | AUTH-1 slice 5                                                        |
| Precondiciones     | Las comunes                                                           |
| Pasos              | 1. Completar y enviar el registro.                                    |
| Datos de prueba    | Datos ficticios                                                       |
| Resultado esperado | Cabecera con la acción `register`; mensaje de verificación.           |
| Automatizado en    | `src/features/auth/captcha/captcha-forms.test.tsx` — `CP-WEB-CAP-004` |

### CP-WEB-CAP-005 — Cada pedido de correo usa su acción

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-005                                                        |
| Título             | Cada pedido de correo usa su acción                                   |
| Tipo / Nivel       | unitaria                                                              |
| Prioridad          | P0                                                                    |
| Trazabilidad       | AUTH-1 slice 5                                                        |
| Precondiciones     | Las comunes                                                           |
| Pasos              | 1. Pedir restablecer, verificar y crear contraseña.                   |
| Datos de prueba    | Correo ficticio                                                       |
| Resultado esperado | Acción `reset` o `email` según el pedido.                             |
| Automatizado en    | `src/features/auth/captcha/captcha-forms.test.tsx` — `CP-WEB-CAP-005` |

### CP-WEB-CAP-006 — El pedido de correo explica que la verificación no está disponible

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-006                                                        |
| Título             | El pedido de correo explica que la verificación no está disponible    |
| Tipo / Nivel       | unitaria                                                              |
| Prioridad          | P1                                                                    |
| Trazabilidad       | AUTH-1 slice 5                                                        |
| Precondiciones     | Las comunes                                                           |
| Pasos              | 1. Responder 503 `CAPTCHA_UNAVAILABLE`.                               |
| Datos de prueba    | Correo ficticio                                                       |
| Resultado esperado | Mensaje propio y widget reiniciado.                                   |
| Automatizado en    | `src/features/auth/captcha/captcha-forms.test.tsx` — `CP-WEB-CAP-006` |

### CP-WEB-CAP-007 — Sin token se envía igual y decide el backend

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-007                                                        |
| Título             | Sin token se envía igual y decide el backend                          |
| Tipo / Nivel       | unitaria                                                              |
| Prioridad          | P1                                                                    |
| Trazabilidad       | AUTH-1 slice 5                                                        |
| Precondiciones     | Las comunes                                                           |
| Pasos              | 1. Enviar antes de que el widget entregue el token.                   |
| Datos de prueba    | Widget que no responde                                                |
| Resultado esperado | Sin cabecera; se muestra el pedido de verificación.                   |
| Automatizado en    | `src/features/auth/captcha/captcha-forms.test.tsx` — `CP-WEB-CAP-007` |

### CP-WEB-CAP-008 — El widget queda en un grupo con nombre y recibe el idioma

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-008                                                        |
| Título             | El widget queda en un grupo con nombre y recibe el idioma             |
| Tipo / Nivel       | a11y                                                                  |
| Prioridad          | P2                                                                    |
| Trazabilidad       | AUTH-1 slice 5                                                        |
| Precondiciones     | Las comunes                                                           |
| Pasos              | 1. Abrir el login con captcha activo.                                 |
| Datos de prueba    | Idioma `es`                                                           |
| Resultado esperado | Grupo "Verificación de seguridad".                                    |
| Automatizado en    | `src/features/auth/captcha/captcha-forms.test.tsx` — `CP-WEB-CAP-008` |

### CP-WEB-CAP-010 — Lee y sanea la configuración

| Campo              | Contenido                                               |
| ------------------ | ------------------------------------------------------- |
| ID                 | CP-WEB-CAP-010                                          |
| Título             | Lee y sanea la configuración                            |
| Tipo / Nivel       | unitaria                                                |
| Prioridad          | P0                                                      |
| Trazabilidad       | AUTH-1 slice 5                                          |
| Precondiciones     | Las comunes                                             |
| Pasos              | 1. Consultar `captcha-config`.                          |
| Datos de prueba    | Envelope con `issuer` con ruta                          |
| Resultado esperado | Origen del issuer y acciones válidas; token de cliente. |
| Automatizado en    | `src/core/captcha/config.test.ts` — `CP-WEB-CAP-010`    |

### CP-WEB-CAP-011 — Configuración inutilizable deja el captcha apagado

| Campo              | Contenido                                                                    |
| ------------------ | ---------------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-011                                                               |
| Título             | Configuración inutilizable deja el captcha apagado                           |
| Tipo / Nivel       | unitaria                                                                     |
| Prioridad          | P0                                                                           |
| Trazabilidad       | AUTH-1 slice 5                                                               |
| Precondiciones     | Las comunes                                                                  |
| Pasos              | 1. Consultar con datos incompletos o inseguros.                              |
| Datos de prueba    | `mode: off`, sin siteKey, issuer de otro origen o ilegible, modo desconocido |
| Resultado esperado | `mode: off`.                                                                 |
| Automatizado en    | `src/core/captcha/config.test.ts` — `CP-WEB-CAP-011`                         |

### CP-WEB-CAP-012 — Admite http en loopback

| Campo              | Contenido                                            |
| ------------------ | ---------------------------------------------------- |
| ID                 | CP-WEB-CAP-012                                       |
| Título             | Admite http en loopback                              |
| Tipo / Nivel       | unitaria                                             |
| Prioridad          | P2                                                   |
| Trazabilidad       | AUTH-1 slice 5                                       |
| Precondiciones     | Las comunes                                          |
| Pasos              | 1. Consultar con issuer local.                       |
| Datos de prueba    | `http://localhost:4000`                              |
| Resultado esperado | Se acepta.                                           |
| Automatizado en    | `src/core/captcha/config.test.ts` — `CP-WEB-CAP-012` |

### CP-WEB-CAP-013 — Cachea la configuración unos segundos

| Campo              | Contenido                                            |
| ------------------ | ---------------------------------------------------- |
| ID                 | CP-WEB-CAP-013                                       |
| Título             | Cachea la configuración unos segundos                |
| Tipo / Nivel       | unitaria                                             |
| Prioridad          | P1                                                   |
| Trazabilidad       | AUTH-1 slice 5                                       |
| Precondiciones     | Las comunes                                          |
| Pasos              | 1. Consultar tres veces y avanzar el reloj.          |
| Datos de prueba    | TTL 30 s                                             |
| Resultado esperado | Dos llamadas al backend.                             |
| Automatizado en    | `src/core/captcha/config.test.ts` — `CP-WEB-CAP-013` |

### CP-WEB-CAP-014 — Con el backend caído queda apagado

| Campo              | Contenido                                            |
| ------------------ | ---------------------------------------------------- |
| ID                 | CP-WEB-CAP-014                                       |
| Título             | Con el backend caído queda apagado                   |
| Tipo / Nivel       | unitaria                                             |
| Prioridad          | P1                                                   |
| Trazabilidad       | AUTH-1 slice 5                                       |
| Precondiciones     | Las comunes                                          |
| Pasos              | 1. Fallar la consulta.                               |
| Datos de prueba    | Error de red                                         |
| Resultado esperado | `mode: off`.                                         |
| Automatizado en    | `src/core/captcha/config.test.ts` — `CP-WEB-CAP-014` |

### CP-WEB-CAP-015 — Ante un fallo conserva el último valor

| Campo              | Contenido                                            |
| ------------------ | ---------------------------------------------------- |
| ID                 | CP-WEB-CAP-015                                       |
| Título             | Ante un fallo conserva el último valor               |
| Tipo / Nivel       | unitaria                                             |
| Prioridad          | P1                                                   |
| Trazabilidad       | AUTH-1 slice 5                                       |
| Precondiciones     | Las comunes                                          |
| Pasos              | 1. Cargar, vencer el TTL y responder 500.            |
| Datos de prueba    | TTL 30 s y 5 s                                       |
| Resultado esperado | Sigue activo y reintenta.                            |
| Automatizado en    | `src/core/captcha/config.test.ts` — `CP-WEB-CAP-015` |

### CP-WEB-CAP-016 — `CAPTCHA_CONFIG_TTL_MS=0` desactiva la caché

| Campo              | Contenido                                            |
| ------------------ | ---------------------------------------------------- |
| ID                 | CP-WEB-CAP-016                                       |
| Título             | `CAPTCHA_CONFIG_TTL_MS=0` desactiva la caché         |
| Tipo / Nivel       | unitaria                                             |
| Prioridad          | P3                                                   |
| Trazabilidad       | AUTH-1 slice 5                                       |
| Precondiciones     | Las comunes                                          |
| Pasos              | 1. Consultar dos veces.                              |
| Datos de prueba    | Variable en `0`                                      |
| Resultado esperado | Dos llamadas.                                        |
| Automatizado en    | `src/core/captcha/config.test.ts` — `CP-WEB-CAP-016` |

### CP-WEB-CAP-017 — Un issuer distinto de `CAPTCHA_FRAME_ORIGIN` no muestra el widget

| Campo              | Contenido                                                         |
| ------------------ | ----------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-017                                                    |
| Título             | Un issuer distinto de `CAPTCHA_FRAME_ORIGIN` no muestra el widget |
| Tipo / Nivel       | unitaria                                                          |
| Prioridad          | P0                                                                |
| Trazabilidad       | AUTH-1 slice 5                                                    |
| Precondiciones     | Las comunes                                                       |
| Pasos              | 1. Consultar con la variable vacía o con otro origen.             |
| Datos de prueba    | Envelope activo                                                   |
| Resultado esperado | `mode: off` y aviso en el log.                                    |
| Automatizado en    | `src/core/captcha/config.test.ts` — `CP-WEB-CAP-017`              |

### CP-WEB-CAP-020 — El BFF de login reenvía el token solo al login

| Campo              | Contenido                                                 |
| ------------------ | --------------------------------------------------------- |
| ID                 | CP-WEB-CAP-020                                            |
| Título             | El BFF de login reenvía el token solo al login            |
| Tipo / Nivel       | unitaria                                                  |
| Prioridad          | P0                                                        |
| Trazabilidad       | AUTH-1 slice 5                                            |
| Precondiciones     | Las comunes                                               |
| Pasos              | 1. POST a `/api/auth/login`.                              |
| Datos de prueba    | `X-Captcha-Token: tok-1`                                  |
| Resultado esperado | Va en `auth/login`, no en `auth/nonce`.                   |
| Automatizado en    | `src/app/api/auth/login/route.test.ts` — `CP-WEB-CAP-020` |

### CP-WEB-CAP-021 — El BFF de registro reenvía el token

| Campo              | Contenido                                                    |
| ------------------ | ------------------------------------------------------------ |
| ID                 | CP-WEB-CAP-021                                               |
| Título             | El BFF de registro reenvía el token                          |
| Tipo / Nivel       | unitaria                                                     |
| Prioridad          | P0                                                           |
| Trazabilidad       | AUTH-1 slice 5                                               |
| Precondiciones     | Las comunes                                                  |
| Pasos              | 1. POST a `/api/auth/register`.                              |
| Datos de prueba    | `X-Captcha-Token: tok-1`                                     |
| Resultado esperado | Llega a `onboarding`.                                        |
| Automatizado en    | `src/app/api/auth/register/route.test.ts` — `CP-WEB-CAP-021` |

### CP-WEB-CAP-022 — El proxy genérico reenvía el token

| Campo              | Contenido                                                      |
| ------------------ | -------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-022                                                 |
| Título             | El proxy genérico reenvía el token                             |
| Tipo / Nivel       | unitaria                                                       |
| Prioridad          | P0                                                             |
| Trazabilidad       | AUTH-1 slice 5                                                 |
| Precondiciones     | Las comunes                                                    |
| Pasos              | 1. POST por `/api/backend/auth/email/*`.                       |
| Datos de prueba    | Token válido y uno de 4097 caracteres                          |
| Resultado esperado | Reenvía el válido y descarta el otro.                          |
| Automatizado en    | `src/core/api-client/backend-proxy.test.ts` — `CP-WEB-CAP-022` |

### CP-WEB-CAP-023 — La CSP abre el issuer solo en `frame-src`

| Campo              | Contenido                                             |
| ------------------ | ----------------------------------------------------- |
| ID                 | CP-WEB-CAP-023                                        |
| Título             | La CSP abre el issuer solo en `frame-src`             |
| Tipo / Nivel       | unitaria                                              |
| Prioridad          | P0                                                    |
| Trazabilidad       | AUTH-1 slice 5                                        |
| Precondiciones     | Las comunes                                           |
| Pasos              | 1. Armar la política con `captchaOrigin`.             |
| Datos de prueba    | Origen ficticio                                       |
| Resultado esperado | Solo `frame-src`.                                     |
| Automatizado en    | `src/lib/security-headers.test.ts` — `CP-WEB-CAP-023` |

### CP-WEB-CAP-024 — `proxy.ts` toma el origen de `CAPTCHA_FRAME_ORIGIN`

| Campo              | Contenido                                                      |
| ------------------ | -------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-024                                                 |
| Título             | `proxy.ts` toma el origen de `CAPTCHA_FRAME_ORIGIN`            |
| Tipo / Nivel       | unitaria                                                       |
| Prioridad          | P0                                                             |
| Trazabilidad       | AUTH-1 slice 5                                                 |
| Precondiciones     | Las comunes                                                    |
| Pasos              | 1. Pedir `/login` con la variable definida.                    |
| Datos de prueba    | Origen ficticio                                                |
| Resultado esperado | La CSP lo incluye en `frame-src` y no hay llamadas al backend. |
| Automatizado en    | `src/proxy.test.ts` — `CP-WEB-CAP-024`                         |

### CP-WEB-CAP-025 — Valida `CAPTCHA_FRAME_ORIGIN`

| Campo              | Contenido                                                                |
| ------------------ | ------------------------------------------------------------------------ |
| ID                 | CP-WEB-CAP-025                                                           |
| Título             | Valida `CAPTCHA_FRAME_ORIGIN`                                            |
| Tipo / Nivel       | unitaria                                                                 |
| Prioridad          | P1                                                                       |
| Trazabilidad       | AUTH-1 slice 5                                                           |
| Precondiciones     | Las comunes                                                              |
| Pasos              | 1. Evaluar valores válidos e inválidos.                                  |
| Datos de prueba    | https, http en loopback, comodín, ruta, credenciales, http remoto, vacío |
| Resultado esperado | Solo orígenes seguros; los inválidos avisan.                             |
| Automatizado en    | `src/lib/captcha-frame-origin.test.ts` — `CP-WEB-CAP-025`                |

### CP-WEB-CAP-030 — Apagado: se ingresa sin widget

| Campo              | Contenido                                 |
| ------------------ | ----------------------------------------- |
| ID                 | CP-WEB-CAP-030                            |
| Título             | Apagado: se ingresa sin widget            |
| Tipo / Nivel       | e2e                                       |
| Prioridad          | P0                                        |
| Trazabilidad       | AUTH-1 slice 5                            |
| Precondiciones     | Las comunes                               |
| Pasos              | 1. Ingresar con el fake-backend en `off`. |
| Datos de prueba    | Usuario fake                              |
| Resultado esperado | Sin iframe; entra a `/admin`.             |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-030`  |

### CP-WEB-CAP-031 — Activo: token de un solo uso en cada intento

| Campo              | Contenido                                    |
| ------------------ | -------------------------------------------- |
| ID                 | CP-WEB-CAP-031                               |
| Título             | Activo: token de un solo uso en cada intento |
| Tipo / Nivel       | e2e                                          |
| Prioridad          | P0                                           |
| Trazabilidad       | AUTH-1 slice 5                               |
| Precondiciones     | Las comunes                                  |
| Pasos              | 1. Fallar un login y volver a ingresar.      |
| Datos de prueba    | Widget simulado, `enforce`                   |
| Resultado esperado | Entra; CSP con el issuer.                    |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-031`     |

### CP-WEB-CAP-032 — Sin token se pide completar la verificación

| Campo              | Contenido                                   |
| ------------------ | ------------------------------------------- |
| ID                 | CP-WEB-CAP-032                              |
| Título             | Sin token se pide completar la verificación |
| Tipo / Nivel       | e2e                                         |
| Prioridad          | P0                                          |
| Trazabilidad       | AUTH-1 slice 5                              |
| Precondiciones     | Las comunes                                 |
| Pasos              | 1. Ingresar con el widget sin responder.    |
| Datos de prueba    | `silent`                                    |
| Resultado esperado | Mensaje y sigue en `/login`.                |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-032`    |

### CP-WEB-CAP-033 — Verificación caída

| Campo              | Contenido                                    |
| ------------------ | -------------------------------------------- |
| ID                 | CP-WEB-CAP-033                               |
| Título             | Verificación caída                           |
| Tipo / Nivel       | e2e                                          |
| Prioridad          | P1                                           |
| Trazabilidad       | AUTH-1 slice 5                               |
| Precondiciones     | Las comunes                                  |
| Pasos              | 1. Ingresar con el backend en `unavailable`. |
| Datos de prueba    | 503                                          |
| Resultado esperado | Mensaje de no disponible.                    |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-033`     |

### CP-WEB-CAP-034 — Registro con captcha activo

| Campo              | Contenido                                |
| ------------------ | ---------------------------------------- |
| ID                 | CP-WEB-CAP-034                           |
| Título             | Registro con captcha activo              |
| Tipo / Nivel       | e2e                                      |
| Prioridad          | P0                                       |
| Trazabilidad       | AUTH-1 slice 5                           |
| Precondiciones     | Las comunes                              |
| Pasos              | 1. Completar el registro.                |
| Datos de prueba    | Datos ficticios                          |
| Resultado esperado | "Revisá tu correo".                      |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-034` |

### CP-WEB-CAP-035 — "Olvidé mi contraseña" con captcha activo

| Campo              | Contenido                                 |
| ------------------ | ----------------------------------------- |
| ID                 | CP-WEB-CAP-035                            |
| Título             | "Olvidé mi contraseña" con captcha activo |
| Tipo / Nivel       | e2e                                       |
| Prioridad          | P0                                        |
| Trazabilidad       | AUTH-1 slice 5                            |
| Precondiciones     | Las comunes                               |
| Pasos              | 1. Pedir el enlace.                       |
| Datos de prueba    | Correo ficticio                           |
| Resultado esperado | Confirmación neutra.                      |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-035`  |

### CP-WEB-CAP-036 — Sin violaciones serias de accesibilidad

| Campo              | Contenido                                |
| ------------------ | ---------------------------------------- |
| ID                 | CP-WEB-CAP-036                           |
| Título             | Sin violaciones serias de accesibilidad  |
| Tipo / Nivel       | a11y                                     |
| Prioridad          | P2                                       |
| Trazabilidad       | AUTH-1 slice 5                           |
| Precondiciones     | Las comunes                              |
| Pasos              | 1. Analizar el formulario con axe.       |
| Datos de prueba    | `enforce`                                |
| Resultado esperado | Sin serious/critical.                    |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-036` |

### CP-WEB-CAP-040 — Login y registro con widget sin cambios visuales

| Campo              | Contenido                                                           |
| ------------------ | ------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-040                                                      |
| Título             | Login y registro con widget sin cambios visuales                    |
| Tipo / Nivel       | e2e visual                                                          |
| Prioridad          | P2                                                                  |
| Trazabilidad       | AUTH-1 slice 5                                                      |
| Precondiciones     | Las comunes                                                         |
| Pasos              | 1. `pnpm test:visual`.                                              |
| Datos de prueba    | Móvil y escritorio, claro y oscuro (8 baselines)                    |
| Resultado esperado | Sin diferencias.                                                    |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `login-captcha`, `register-captcha` |

### CP-WEB-CAP-037 — En modo host la CSP deja cargar el proveedor en la página

| Campo              | Contenido                                                                         |
| ------------------ | --------------------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-037                                                                    |
| Título             | En modo host la CSP deja cargar el proveedor en la página                         |
| Tipo / Nivel       | e2e                                                                               |
| Prioridad          | P0                                                                                |
| Trazabilidad       | AUTH-1, widget 1.13 (modo host)                                                   |
| Precondiciones     | Las comunes; `host: true` en el fake-backend                                      |
| Pasos              | 1. Abrir el login. 2. Ingresar.                                                   |
| Datos de prueba    | Script de Turnstile sustituido por un doble                                       |
| Resultado esperado | El proveedor se dibuja en la página, sin violaciones de CSP, y el login funciona. |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-037`                                          |

### CP-WEB-CAP-050 — Con captcha, el proveedor por defecto entra en script-src y frame-src

| Campo              | Contenido                                                               |
| ------------------ | ----------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-050                                                          |
| Título             | Con captcha, el proveedor por defecto entra en script-src y frame-src   |
| Tipo / Nivel       | unitaria                                                                |
| Prioridad          | P0                                                                      |
| Trazabilidad       | AUTH-1, widget 1.13 (modo host)                                         |
| Precondiciones     | Las comunes                                                             |
| Pasos              | 1. Armar la CSP sin `CAPTCHA_PROVIDER_ORIGINS`.                         |
| Datos de prueba    | Origen ficticio de guardian                                             |
| Resultado esperado | `https://challenges.cloudflare.com` solo en `script-src` y `frame-src`. |
| Automatizado en    | `src/lib/security-headers.test.ts` — `CP-WEB-CAP-050`                   |

### CP-WEB-CAP-051 — Sin captcha no se abre ningún proveedor

| Campo              | Contenido                                             |
| ------------------ | ----------------------------------------------------- |
| ID                 | CP-WEB-CAP-051                                        |
| Título             | Sin captcha no se abre ningún proveedor               |
| Tipo / Nivel       | unitaria                                              |
| Prioridad          | P0                                                    |
| Trazabilidad       | AUTH-1, widget 1.13 (modo host)                       |
| Precondiciones     | Las comunes                                           |
| Pasos              | 1. Armar la CSP sin origen de captcha válido.         |
| Datos de prueba    | Origen vacío o `http` externo                         |
| Resultado esperado | La CSP no menciona al proveedor.                      |
| Automatizado en    | `src/lib/security-headers.test.ts` — `CP-WEB-CAP-051` |

### CP-WEB-CAP-052 — CAPTCHA_PROVIDER_ORIGINS reemplaza al valor por defecto

| Campo              | Contenido                                               |
| ------------------ | ------------------------------------------------------- |
| ID                 | CP-WEB-CAP-052                                          |
| Título             | CAPTCHA_PROVIDER_ORIGINS reemplaza al valor por defecto |
| Tipo / Nivel       | unitaria                                                |
| Prioridad          | P1                                                      |
| Trazabilidad       | AUTH-1, widget 1.13 (modo host)                         |
| Precondiciones     | Las comunes                                             |
| Pasos              | 1. Armar la CSP con una lista propia.                   |
| Datos de prueba    | Orígenes de reCAPTCHA y valores inválidos               |
| Resultado esperado | Entran solo los válidos; sin Turnstile.                 |
| Automatizado en    | `src/lib/security-headers.test.ts` — `CP-WEB-CAP-052`   |

### CP-WEB-CAP-053 — Validación de CAPTCHA_PROVIDER_ORIGINS

| Campo              | Contenido                                                                   |
| ------------------ | --------------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-053                                                              |
| Título             | Validación de CAPTCHA_PROVIDER_ORIGINS                                      |
| Tipo / Nivel       | unitaria                                                                    |
| Prioridad          | P1                                                                          |
| Trazabilidad       | AUTH-1, widget 1.13 (modo host)                                             |
| Precondiciones     | Funciones puras                                                             |
| Pasos              | 1. Parsear listas vacías, válidas e inválidas.                              |
| Datos de prueba    | Comodines y `http` externo                                                  |
| Resultado esperado | Vacío: Turnstile; lo inválido se descarta con aviso, sin volver al default. |
| Automatizado en    | `src/lib/captcha-frame-origin.test.ts` — `CP-WEB-CAP-053`                   |

### CP-WEB-CAP-054 — proxy.ts pasa los orígenes del proveedor a la CSP

| Campo              | Contenido                                           |
| ------------------ | --------------------------------------------------- |
| ID                 | CP-WEB-CAP-054                                      |
| Título             | proxy.ts pasa los orígenes del proveedor a la CSP   |
| Tipo / Nivel       | unitaria                                            |
| Prioridad          | P1                                                  |
| Trazabilidad       | AUTH-1, widget 1.13 (modo host)                     |
| Precondiciones     | Variables simuladas                                 |
| Pasos              | 1. Pedir `/login`.                                  |
| Datos de prueba    | Origen ficticio                                     |
| Resultado esperado | El proveedor aparece en `script-src` y `frame-src`. |
| Automatizado en    | `src/proxy.test.ts` — `CP-WEB-CAP-054`              |

### CP-WEB-CAP-038 — En modo host el proveedor sigue el tema de la app y ocupa el ancho

| Campo              | Contenido                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| ID                 | CP-WEB-CAP-038                                                                                         |
| Título             | En modo host el proveedor sigue el tema de la app y ocupa el ancho                                     |
| Tipo / Nivel       | e2e                                                                                                    |
| Prioridad          | P1                                                                                                     |
| Trazabilidad       | AUTH-1, widget 1.14 (modo host)                                                                        |
| Precondiciones     | Fake-backend en modo host; `api.js` simulado                                                           |
| Pasos              | 1. Abrir `/login` con el sistema en claro. 2. Cambiar el tema a claro desde otra pestaña. 3. Ingresar. |
| Datos de prueba    | `ana@tekoapp.com.py`                                                                                   |
| Resultado esperado | Primero oscuro (app), después claro; `flexible`; se redibuja, hay token nuevo y se ingresa.            |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-038`                                                               |

### CP-WEB-CAP-039 — En modo host el proveedor sigue el idioma de la app

| Campo              | Contenido                                           |
| ------------------ | --------------------------------------------------- |
| ID                 | CP-WEB-CAP-039                                      |
| Título             | En modo host el proveedor sigue el idioma de la app |
| Tipo / Nivel       | e2e                                                 |
| Prioridad          | P1                                                  |
| Trazabilidad       | AUTH-1, widget 1.14 (modo host)                     |
| Precondiciones     | Fake-backend en modo host; `api.js` simulado        |
| Pasos              | 1. Abrir `/login`. 2. Cambiar el idioma a English.  |
| Datos de prueba    | —                                                   |
| Resultado esperado | El proveedor recibe `es` y después `en`.            |
| Automatizado en    | `e2e/captcha.spec.ts` — `CP-WEB-CAP-039`            |

### CP-WEB-CAP-055 — El widget pide el proveedor a lo ancho

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-055                                                        |
| Título             | El widget pide el proveedor a lo ancho                                |
| Tipo / Nivel       | unitaria (componente)                                                 |
| Prioridad          | P1                                                                    |
| Trazabilidad       | AUTH-1, widget 1.14 (modo host)                                       |
| Precondiciones     | Widget simulado                                                       |
| Pasos              | 1. Renderizar el campo.                                               |
| Datos de prueba    | —                                                                     |
| Resultado esperado | `size` y `providerSize` en `flexible`; `locale` de la app.            |
| Automatizado en    | `src/features/auth/captcha/captcha-field.test.tsx` — `CP-WEB-CAP-055` |

### CP-WEB-CAP-056 — El widget recibe el tema resuelto de la app

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-056                                                        |
| Título             | El widget recibe el tema resuelto de la app                           |
| Tipo / Nivel       | unitaria (componente)                                                 |
| Prioridad          | P1                                                                    |
| Trazabilidad       | AUTH-1, widget 1.14 (modo host)                                       |
| Precondiciones     | `next-themes` simulado                                                |
| Pasos              | 1. Renderizar con cada tema.                                          |
| Datos de prueba    | claro, oscuro, sin resolver                                           |
| Resultado esperado | `light`, `dark`, `auto`.                                              |
| Automatizado en    | `src/features/auth/captcha/captcha-field.test.tsx` — `CP-WEB-CAP-056` |

### CP-WEB-CAP-057 — Cambiar el tema no remonta ni pierde el token

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-057                                                        |
| Título             | Cambiar el tema no remonta ni pierde el token                         |
| Tipo / Nivel       | unitaria (componente)                                                 |
| Prioridad          | P1                                                                    |
| Trazabilidad       | AUTH-1, widget 1.14 (modo host)                                       |
| Precondiciones     | Widget simulado                                                       |
| Pasos              | 1. Cambiar el tema. 2. Avisar vencimiento.                            |
| Datos de prueba    | —                                                                     |
| Resultado esperado | Un solo montaje y token vigente; con `onExpired` se descarta.         |
| Automatizado en    | `src/features/auth/captcha/captcha-field.test.tsx` — `CP-WEB-CAP-057` |

### CP-WEB-CAP-058 — Cambiar el idioma descarta el token

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-058                                                        |
| Título             | Cambiar el idioma descarta el token                                   |
| Tipo / Nivel       | unitaria (componente)                                                 |
| Prioridad          | P1                                                                    |
| Trazabilidad       | AUTH-1, widget 1.14 (modo host)                                       |
| Precondiciones     | Widget simulado                                                       |
| Pasos              | 1. Cambiar `es` por `en`.                                             |
| Datos de prueba    | —                                                                     |
| Resultado esperado | El widget recibe `en` y el token anterior no se envía.                |
| Automatizado en    | `src/features/auth/captcha/captcha-field.test.tsx` — `CP-WEB-CAP-058` |

### CP-WEB-CAP-059 — Login en modo host: capturas

| Campo              | Contenido                                            |
| ------------------ | ---------------------------------------------------- |
| ID                 | CP-WEB-CAP-059                                       |
| Título             | Login en modo host: capturas                         |
| Tipo / Nivel       | e2e visual                                           |
| Prioridad          | P2                                                   |
| Trazabilidad       | AUTH-1, widget 1.14 (modo host)                      |
| Precondiciones     | Fake-backend en modo host; `api.js` simulado         |
| Pasos              | 1. `pnpm test:visual -g captcha`.                    |
| Datos de prueba    | Móvil y escritorio, claro y oscuro (4 baselines)     |
| Resultado esperado | Sin diferencias.                                     |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `login-captcha-host` |

### CP-WEB-CAP-060 — El verde de marca se convierte a hex

| Campo              | Contenido                                                   |
| ------------------ | ----------------------------------------------------------- |
| ID                 | CP-WEB-CAP-060                                              |
| Título             | El verde de marca se convierte a hex                        |
| Tipo / Nivel       | unitaria                                                    |
| Prioridad          | P2                                                          |
| Trazabilidad       | AUTH-1, widget 1.16                                         |
| Precondiciones     | Ninguna fuera del runner; widget simulado en 063            |
| Pasos              | 1. Convertir `oklch(0.640 0.175 146.7)`.                    |
| Datos de prueba    | —                                                           |
| Resultado esperado | `#28A745` con ±1 por canal.                                 |
| Automatizado en    | `src/design-system/tokens/color.test.ts` — `CP-WEB-CAP-060` |

### CP-WEB-CAP-061 — La conversión respeta el rango sRGB y rechaza otros formatos

| Campo              | Contenido                                                              |
| ------------------ | ---------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-061                                                         |
| Título             | La conversión respeta el rango sRGB y rechaza otros formatos           |
| Tipo / Nivel       | unitaria                                                               |
| Prioridad          | P2                                                                     |
| Trazabilidad       | AUTH-1, widget 1.16                                                    |
| Precondiciones     | Ninguna fuera del runner; widget simulado en 063                       |
| Pasos              | 1. Convertir negro, blanco y un color fuera de gamut. 2. Pasar un hex. |
| Datos de prueba    | Valores oklch extremos                                                 |
| Resultado esperado | Canales recortados a 00..FF; el hex lanza error.                       |
| Automatizado en    | `src/design-system/tokens/color.test.ts` — `CP-WEB-CAP-061`            |

### CP-WEB-CAP-062 — El radio de marca llega en px enteros entre 0 y 24

| Campo              | Contenido                                                   |
| ------------------ | ----------------------------------------------------------- |
| ID                 | CP-WEB-CAP-062                                              |
| Título             | El radio de marca llega en px enteros entre 0 y 24          |
| Tipo / Nivel       | unitaria                                                    |
| Prioridad          | P2                                                          |
| Trazabilidad       | AUTH-1, widget 1.16                                         |
| Precondiciones     | Ninguna fuera del runner; widget simulado en 063            |
| Pasos              | 1. Convertir `0.625rem`, `3rem` y `0rem`.                   |
| Datos de prueba    | —                                                           |
| Resultado esperado | 10, 24 y 0; una dimensión no rem lanza error.               |
| Automatizado en    | `src/design-system/tokens/color.test.ts` — `CP-WEB-CAP-062` |

### CP-WEB-CAP-063 — El widget recibe color y radio de la marca

| Campo              | Contenido                                                             |
| ------------------ | --------------------------------------------------------------------- |
| ID                 | CP-WEB-CAP-063                                                        |
| Título             | El widget recibe color y radio de la marca                            |
| Tipo / Nivel       | unitaria (componente)                                                 |
| Prioridad          | P1                                                                    |
| Trazabilidad       | AUTH-1, widget 1.16                                                   |
| Precondiciones     | Ninguna fuera del runner; widget simulado en 063                      |
| Pasos              | 1. Renderizar el campo de captcha.                                    |
| Datos de prueba    | Tokens de `tokens.json`                                               |
| Resultado esperado | El widget recibe `primary` y `radius` derivados de los tokens.        |
| Automatizado en    | `src/features/auth/captcha/captcha-field.test.tsx` — `CP-WEB-CAP-063` |

## Pago y alta de solicitudes

Acciones con sesión (`payment`, `service_create`): cada una tiene su modo en `actionModes`.

| ID             | Qué verifica                                                              | Prioridad | Automatizado en                                              |
| -------------- | ------------------------------------------------------------------------- | --------- | ------------------------------------------------------------ |
| CP-WEB-CAP-064 | Un pago nuevo manda el token en el alta y no en la sesión de checkout     | P0        | `src/features/auth/captcha/captcha-session-actions.test.tsx` |
| CP-WEB-CAP-065 | Un pago pendiente manda el token al abrir la sesión                       | P0        | `src/features/auth/captcha/captcha-session-actions.test.tsx` |
| CP-WEB-CAP-066 | Con la acción apagada no hay widget aunque las cuentas lo exijan          | P1        | `src/features/auth/captcha/captcha-session-actions.test.tsx` |
| CP-WEB-CAP-067 | El alta de la solicitud usa la acción `service_create`                    | P0        | `src/features/auth/captcha/captcha-session-actions.test.tsx` |
| CP-WEB-CAP-068 | La configuración queda activa si solo una acción con sesión exige captcha | P1        | `src/core/captcha/config.test.ts`                            |
