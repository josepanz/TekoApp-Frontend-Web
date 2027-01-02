# CP-SEC — Headers de seguridad (W4, opcional)

Oleada W4. `next.config.ts` aplica los headers de `src/lib/security-headers.ts`. Formato según `openspec/ecosystem/qa-doc-standard.md` §2.

## Defectos y observaciones

- **Decisión documentada:** la CSP queda en `Content-Security-Policy-Report-Only`: Next inyecta scripts y estilos inline sin nonce y los orígenes del iframe de checkout y del WebSocket se conocen en runtime; una CSP enforced estricta podría romper pantallas sin que las pruebas lo detecten. Endurecerla (nonce, orígenes exactos) es una decisión pendiente. Enforced: nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy y HSTS.

## Casos

### CP-WEB-SEC-331 — la Web responde con los headers de seguridad (la CSP se verifica en CP-WEB-SEC-332)

| Campo              | Contenido                                                                                                                                                                                                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SEC-331                                                                                                                                                                                                                                                                                  |
| Título             | la Web responde con los headers de seguridad (la CSP se verifica en CP-WEB-SEC-332)                                                                                                                                                                                                             |
| Tipo / Nivel       | e2e (backend real, UI) + a11y                                                                                                                                                                                                                                                                   |
| Prioridad          | P2                                                                                                                                                                                                                                                                                              |
| Trazabilidad       | W4 headers de seguridad                                                                                                                                                                                                                                                                         |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w4-ratings-tracking-cumplimiento`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado, compliance y admin; datos únicos por corrida (`RUN`). |
| Pasos              | 1. `GET /login` y `GET /api/health`.<br>2. Leer los headers de respuesta.                                                                                                                                                                                                                       |
| Datos de prueba    | —                                                                                                                                                                                                                                                                                               |
| Resultado esperado | Headers estáticos presentes. Desde 2026-12-21 la CSP ya no es Report-Only (ver CP-WEB-SEC-332).                                                                                                                                                                                                 |
| Automatizado en    | `e2e/real/w4-4-cumplimiento.spec.ts` — `CP-WEB-SEC-331`; unitaria `src/lib/security-headers.test.ts`                                                                                                                                                                                            |

### CP-WEB-SEC-332 — la CSP responde en modo bloqueo, con el origen del backend en connect-src y sin unsafe-eval

| Campo              | Contenido                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SEC-332                                                                                                                                                                                                                                                                  |
| Título             | la CSP responde en modo bloqueo, con el origen del backend en connect-src y sin unsafe-eval                                                                                                                                                                                     |
| Tipo / Nivel       | e2e + unitaria                                                                                                                                                                                                                                                                  |
| Prioridad          | P1                                                                                                                                                                                                                                                                              |
| Trazabilidad       | A.6                                                                                                                                                                                                                                                                             |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `fix/w4-backlog-decisiones`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado, compliance y admin; datos únicos por corrida (`RUN`). |
| Pasos              | 1. `GET /login`.<br>2. Leer `Content-Security-Policy` y `Content-Security-Policy-Report-Only`.                                                                                                                                                                                  |
| Datos de prueba    | —                                                                                                                                                                                                                                                                               |
| Resultado esperado | `Content-Security-Policy` presente con `frame-ancestors 'none'` y `ws://localhost:3100` en `connect-src`; sin `unsafe-eval`; sin Report-Only. Los flujos legítimos (checkout en iframe, seguimiento WS, mapas) siguen funcionando en la corrida completa.                       |
| Automatizado en    | `e2e/real/w4-5-decisiones.spec.ts` — `CP-WEB-SEC-332`; unitarias `src/lib/security-headers.test.ts`, `src/proxy.test.ts`                                                                                                                                                        |

### CP-WEB-SEC-333 — el BFF informa al backend la IP del navegador

| Campo              | Contenido                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ID                 | CP-WEB-SEC-333                                                                                                                                                     |
| Título             | el BFF informa al backend la IP del navegador                                                                                                                      |
| Tipo / Nivel       | unitaria                                                                                                                                                           |
| Prioridad          | P1                                                                                                                                                                 |
| Trazabilidad       | openspec/decisions.md (2026-12-27)                                                                                                                                 |
| Precondiciones     | Unitarias: `fetch` y `env` mockeados. e2e: stack e2e del Backend arriba y sembrado.                                                                                |
| Pasos              | Ver la automatización.                                                                                                                                             |
| Datos de prueba    | —                                                                                                                                                                  |
| Resultado esperado | Con una IP válida se envía `X-Teko-Client-Ip` (más `X-Teko-Client-Token` en rutas de usuario); sin IP no se envía nada; los `X-Teko-*` del navegador no se copian. |
| Automatizado en    | `src/core/api-client/client-ip.test.ts` y los tests de proxy, rutas de auth, sesión y env                                                                          |

### CP-WEB-SEC-334 — el proxy rechaza segmentos de ruta que no son un nombre simple

| Campo              | Contenido                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SEC-334                                                                                                                |
| Título             | el proxy rechaza segmentos de ruta que no son un nombre simple                                                                |
| Tipo / Nivel       | unitaria + e2e                                                                                                                |
| Prioridad          | P1                                                                                                                            |
| Trazabilidad       | openspec/decisions.md (2026-12-27)                                                                                            |
| Precondiciones     | Unitarias: `fetch` y `env` mockeados. e2e: stack e2e del Backend arriba y sembrado.                                           |
| Pasos              | Ver la automatización.                                                                                                        |
| Datos de prueba    | —                                                                                                                             |
| Resultado esperado | 400 sin llamar al backend.                                                                                                    |
| Automatizado en    | `src/core/api-client/backend-paths.test.ts`, `src/app/api/backend/[...path]/route.test.ts`, `e2e/real/s1-bff-limites.spec.ts` |

### CP-WEB-SEC-335 — el checkout solo admite los orígenes de la pasarela configurados

| Campo              | Contenido                                                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SEC-335                                                                                                                                  |
| Título             | el checkout solo admite los orígenes de la pasarela configurados                                                                                |
| Tipo / Nivel       | unitaria + e2e                                                                                                                                  |
| Prioridad          | P1                                                                                                                                              |
| Trazabilidad       | openspec/decisions.md (2026-12-27)                                                                                                              |
| Precondiciones     | Unitarias: `fetch` y `env` mockeados. e2e: stack e2e del Backend arriba y sembrado.                                                             |
| Pasos              | Ver la automatización.                                                                                                                          |
| Datos de prueba    | —                                                                                                                                               |
| Resultado esperado | `frame-src` y `form-action` sin `https:` abierto; aviso al arrancar ante un origen http en producción.                                          |
| Automatizado en    | `src/lib/payment-gateway-origins.test.ts`, `src/lib/security-headers.test.ts`, `src/instrumentation.test.ts`, `e2e/real/s1-bff-limites.spec.ts` |

### CP-WEB-SEC-336 — el proxy no reenvía la cookie de refresh a las rutas que no la leen

| Campo              | Contenido                                                                                                            |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SEC-336                                                                                                       |
| Título             | el proxy no reenvía la cookie de refresh a las rutas que no la leen                                                  |
| Tipo / Nivel       | unitaria                                                                                                             |
| Prioridad          | P1                                                                                                                   |
| Trazabilidad       | roadmap S2-A02 (cookies)                                                                                             |
| Precondiciones     | `fetch` y `env` mockeados.                                                                                           |
| Pasos              | Ver la automatización.                                                                                               |
| Datos de prueba    | cookie `accessToken=…; refreshToken=…`                                                                               |
| Resultado esperado | El header `Cookie` al backend no lleva `refreshToken` salvo en `auth/refresh-token` y `auth/logout`; el resto igual. |
| Automatizado en    | `src/core/api-client/backend-proxy.test.ts` — `forwardableCookies`                                                   |
