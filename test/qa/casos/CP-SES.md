# CP-SES — Dispositivos y sesiones activas

AUTH-1 slice 3. Spec: `openspec/specs/sessions-and-devices.md`. Formato según `openspec/ecosystem/qa-doc-standard.md` §2.

### CP-WEB-SES-001 — Reconoce navegador y sistema desde el user agent

| Campo              | Contenido                                                                           |
| ------------------ | ----------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-001                                                                      |
| Título             | Reconoce navegador y sistema desde el user agent                                    |
| Tipo / Nivel       | unitaria                                                                            |
| Prioridad          | P2                                                                                  |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                           |
| Precondiciones     | Función pura                                                                        |
| Pasos              | 1. Llamar `parseUserAgent` con cada user agent.                                     |
| Datos de prueba    | Chrome, Edge, Opera, Safari, Firefox, Samsung Internet; `null`, `node`, `Dart/…`    |
| Resultado esperado | Devuelve navegador y SO; `null` si no se reconocen.                                 |
| Automatizado en    | `src/features/sessions/user-agent.test.ts` — `reconoce %s`, `devuelve null para %j` |

### CP-WEB-SES-002 — Muestra los datos de cada sesión y marca la actual

| Campo              | Contenido                                                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-002                                                                                                                            |
| Título             | Muestra los datos de cada sesión y marca la actual                                                                                        |
| Tipo / Nivel       | unitaria                                                                                                                                  |
| Prioridad          | P1                                                                                                                                        |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                                                                 |
| Precondiciones     | Vitest + jsdom + MSW; sin backend.                                                                                                        |
| Pasos              | 1. Abrir la lista con dos sesiones.                                                                                                       |
| Datos de prueba    | Una actual y otra sin user agent ni IP                                                                                                    |
| Resultado esperado | Dispositivo, IP, tiempo relativo, "Este dispositivo"; "Dispositivo desconocido" e "IP no disponible".                                     |
| Automatizado en    | `src/features/sessions/components/sessions-list.test.tsx` — `muestra dispositivo, IP, última actividad y la marca del dispositivo actual` |

### CP-WEB-SES-003 — Cierra otra sesión solo tras confirmar

| Campo              | Contenido                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-003                                                                                             |
| Título             | Cierra otra sesión solo tras confirmar                                                                     |
| Tipo / Nivel       | unitaria                                                                                                   |
| Prioridad          | P1                                                                                                         |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                                  |
| Precondiciones     | Vitest + jsdom + MSW; sin backend.                                                                         |
| Pasos              | 1. Elegir "Cerrar sesión" en otra sesión.<br>2. Confirmar.                                                 |
| Datos de prueba    | `ses-otra`                                                                                                 |
| Resultado esperado | Un `DELETE`; la fila desaparece.                                                                           |
| Automatizado en    | `src/features/sessions/components/sessions-list.test.tsx` — `cierra otra sesión solo después de confirmar` |

### CP-WEB-SES-004 — Cancelar no cierra nada

| Campo              | Contenido                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-004                                                                                        |
| Título             | Cancelar no cierra nada                                                                               |
| Tipo / Nivel       | unitaria                                                                                              |
| Prioridad          | P2                                                                                                    |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                             |
| Precondiciones     | Vitest + jsdom + MSW; sin backend.                                                                    |
| Pasos              | 1. "Cerrar las demás sesiones".<br>2. Cancelar.                                                       |
| Datos de prueba    | —                                                                                                     |
| Resultado esperado | Ninguna llamada de cierre.                                                                            |
| Automatizado en    | `src/features/sessions/components/sessions-list.test.tsx` — `cancelar la confirmación no cierra nada` |

### CP-WEB-SES-005 — Cerrar la sesión actual usa el logout

| Campo              | Contenido                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-005                                                                                                                |
| Título             | Cerrar la sesión actual usa el logout                                                                                         |
| Tipo / Nivel       | unitaria                                                                                                                      |
| Prioridad          | P1                                                                                                                            |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                                                     |
| Precondiciones     | Vitest + jsdom + MSW; sin backend.                                                                                            |
| Pasos              | 1. Cerrar la sesión de este dispositivo y confirmar.                                                                          |
| Datos de prueba    | `ses-actual`                                                                                                                  |
| Resultado esperado | `POST /api/auth/logout` y redirección a `/login`; sin `DELETE`.                                                               |
| Automatizado en    | `src/features/sessions/components/sessions-list.test.tsx` — `cerrar la sesión actual usa el logout y va al login, sin DELETE` |

### CP-WEB-SES-006 — Cierra las demás sesiones e informa cuántas

| Campo              | Contenido                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-006                                                                                            |
| Título             | Cierra las demás sesiones e informa cuántas                                                               |
| Tipo / Nivel       | unitaria                                                                                                  |
| Prioridad          | P1                                                                                                        |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                                 |
| Precondiciones     | Vitest + jsdom + MSW; sin backend.                                                                        |
| Pasos              | 1. "Cerrar las demás sesiones" y confirmar.                                                               |
| Datos de prueba    | `revoked: 1`                                                                                              |
| Resultado esperado | Queda solo la actual; aviso con la cantidad.                                                              |
| Automatizado en    | `src/features/sessions/components/sessions-list.test.tsx` — `cierra las demás sesiones e informa cuántas` |

### CP-WEB-SES-007 — Ante 409 CURRENT_SESSION_UNKNOWN pide volver a ingresar

| Campo              | Contenido                                                                                                                              |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-007                                                                                                                         |
| Título             | Ante 409 CURRENT_SESSION_UNKNOWN pide volver a ingresar                                                                                |
| Tipo / Nivel       | unitaria                                                                                                                               |
| Prioridad          | P1                                                                                                                                     |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                                                              |
| Precondiciones     | Vitest + jsdom + MSW; sin backend.                                                                                                     |
| Pasos              | 1. Confirmar "Cerrar las demás" con respuesta 409.<br>2. Elegir "Volver a ingresar".                                                   |
| Datos de prueba    | envelope de error 409                                                                                                                  |
| Resultado esperado | Aviso visible; el botón cierra sesión y va a `/login`.                                                                                 |
| Automatizado en    | `src/features/sessions/components/sessions-list.test.tsx` — `con 409 CURRENT_SESSION_UNKNOWN pide volver a ingresar y permite hacerlo` |

### CP-WEB-SES-008 — Ante 404 avisa que ya estaba cerrada

| Campo              | Contenido                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-008                                                                                                        |
| Título             | Ante 404 avisa que ya estaba cerrada                                                                                  |
| Tipo / Nivel       | unitaria                                                                                                              |
| Prioridad          | P2                                                                                                                    |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                                             |
| Precondiciones     | Vitest + jsdom + MSW; sin backend.                                                                                    |
| Pasos              | 1. Cerrar una sesión que responde 404.                                                                                |
| Datos de prueba    | —                                                                                                                     |
| Resultado esperado | Aviso informativo y lista actualizada.                                                                                |
| Automatizado en    | `src/features/sessions/components/sessions-list.test.tsx` — `con 404 avisa que ya estaba cerrada y refresca la lista` |

### CP-WEB-SES-009 — Permite reintentar si la carga falla

| Campo              | Contenido                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-009                                                                                                        |
| Título             | Permite reintentar si la carga falla                                                                                  |
| Tipo / Nivel       | unitaria                                                                                                              |
| Prioridad          | P2                                                                                                                    |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                                             |
| Precondiciones     | Vitest + jsdom + MSW; sin backend.                                                                                    |
| Pasos              | 1. Primera carga 500.<br>2. "Reintentar".                                                                             |
| Datos de prueba    | —                                                                                                                     |
| Resultado esperado | Se muestra la lista.                                                                                                  |
| Automatizado en    | `src/features/sessions/components/sessions-list.test.tsx` — `si la carga falla muestra el error y permite reintentar` |

### CP-WEB-SES-010 — Reenvía el User-Agent al renovar la sesión

| Campo              | Contenido                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-010                                                                                     |
| Título             | Reenvía el User-Agent al renovar la sesión                                                         |
| Tipo / Nivel       | unitaria                                                                                           |
| Prioridad          | P1                                                                                                 |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                          |
| Precondiciones     | `fetch` mockeado                                                                                   |
| Pasos              | 1. `refreshSession` con header `user-agent`.                                                       |
| Datos de prueba    | `Mozilla/5.0 x`                                                                                    |
| Resultado esperado | La llamada al backend lleva ese `User-Agent`.                                                      |
| Automatizado en    | `src/core/auth/refresh.test.ts` — `CP-WEB-SES-010: reenvía el User-Agent del navegador al renovar` |

### CP-WEB-SES-011 — Reenvía el User-Agent aunque no haya secreto de IP

| Campo              | Contenido                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-011                                                                                                      |
| Título             | Reenvía el User-Agent aunque no haya secreto de IP                                                                  |
| Tipo / Nivel       | unitaria                                                                                                            |
| Prioridad          | P1                                                                                                                  |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                                           |
| Precondiciones     | Sin `BFF_FORWARD_SECRET`                                                                                            |
| Pasos              | 1. `clientDeviceHeaders`.                                                                                           |
| Datos de prueba    | —                                                                                                                   |
| Resultado esperado | Solo `User-Agent`.                                                                                                  |
| Automatizado en    | `src/core/api-client/client-ip.test.ts` — `CP-WEB-SES-011: reenvía el User-Agent aunque no haya secreto para la IP` |

### CP-WEB-SES-012 — Formatea el tiempo relativo por idioma

| Campo              | Contenido                                                                  |
| ------------------ | -------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-012                                                             |
| Título             | Formatea el tiempo relativo por idioma                                     |
| Tipo / Nivel       | unitaria                                                                   |
| Prioridad          | P2                                                                         |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                  |
| Precondiciones     | Función pura                                                               |
| Pasos              | 1. `formatRelativeTime` con "ahora" fijo.                                  |
| Datos de prueba    | 10 s a 2 años                                                              |
| Resultado esperado | "ahora", "hace N …" / "N … ago".                                           |
| Automatizado en    | `src/lib/formatters.test.ts` — `CP-WEB-SES-012: %i segundos atrás es "%s"` |

### CP-WEB-SES-020 — Lista, cierra una y cierra las demás

| Campo              | Contenido                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SES-020                                                                                       |
| Título             | Lista, cierra una y cierra las demás                                                                 |
| Tipo / Nivel       | e2e                                                                                                  |
| Prioridad          | P1                                                                                                   |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                                            |
| Precondiciones     | fake-backend + build de producción; usuario `ana@tekoapp.com.py`.                                    |
| Pasos              | 1. Login.<br>2. Perfil → "Ver sesiones activas".<br>3. Cerrar Safari en iOS.<br>4. Cerrar las demás. |
| Datos de prueba    | 4 sesiones sembradas                                                                                 |
| Resultado esperado | 4 → 3 → 1 filas; sin violaciones axe serias.                                                         |
| Automatizado en    | `e2e/sessions.spec.ts` — `lista las sesiones, cierra una y cierra las demás`                         |

### CP-WEB-SES-021 — El diálogo funciona con teclado

| Campo              | Contenido                                                                      |
| ------------------ | ------------------------------------------------------------------------------ |
| ID                 | CP-WEB-SES-021                                                                 |
| Título             | El diálogo funciona con teclado                                                |
| Tipo / Nivel       | a11y                                                                           |
| Prioridad          | P2                                                                             |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                      |
| Precondiciones     | fake-backend + build de producción; usuario `ana@tekoapp.com.py`.              |
| Pasos              | 1. Enfocar "Cerrar sesión", Enter.<br>2. Escape.                               |
| Datos de prueba    | —                                                                              |
| Resultado esperado | El diálogo abre y cierra; el foco vuelve al botón.                             |
| Automatizado en    | `e2e/sessions.spec.ts` — `el diálogo se maneja con teclado y devuelve el foco` |

### CP-WEB-SES-022 — Cerrar este dispositivo lleva al login

| Campo              | Contenido                                                                      |
| ------------------ | ------------------------------------------------------------------------------ |
| ID                 | CP-WEB-SES-022                                                                 |
| Título             | Cerrar este dispositivo lleva al login                                         |
| Tipo / Nivel       | e2e                                                                            |
| Prioridad          | P1                                                                             |
| Trazabilidad       | AUTH-1 slice 3, contrato `/auth/sessions`                                      |
| Precondiciones     | fake-backend + build de producción; usuario `ana@tekoapp.com.py`.              |
| Pasos              | 1. Cerrar "Chrome en Windows" y confirmar.                                     |
| Datos de prueba    | sesión actual                                                                  |
| Resultado esperado | URL `/login`.                                                                  |
| Automatizado en    | `e2e/sessions.spec.ts` — `cerrar la sesión de este dispositivo lleva al login` |
