# CP-M2M — Cliente de máquina de guardian en el BFF

Especificación según `openspec/ecosystem/qa-doc-standard.md` §2. Trazabilidad general:
`openspec/decisions.md` "Cliente de máquina de guardian en el BFF" (2026-12-31).

Precondiciones: unitarias con `fetch`, `env` y logger mockeados; e2e contra el fake-backend, que emite los
tokens y exige el Bearer en las rutas previas a la sesión.

| ID             | Título                                                     | Tipo     | Prioridad | Resultado esperado                                                                             | Automatizado en                      |
| -------------- | ---------------------------------------------------------- | -------- | --------- | ---------------------------------------------------------------------------------------------- | ------------------------------------ |
| CP-WEB-M2M-001 | Pide el token con client_credentials                       | unitaria | P0        | Basic con id y secreto; grant, scope y audiencia                                               | `client-token.test.ts`               |
| CP-WEB-M2M-002 | Cachea el token hasta poco antes de vencer                 | unitaria | P0        | Reusa hasta 30 s antes; sin `expires_in` asume 300 s                                           | `client-token.test.ts`               |
| CP-WEB-M2M-003 | Un solo pedido ante llamadas concurrentes                  | unitaria | P0        | Una llamada al emisor                                                                          | `client-token.test.ts`               |
| CP-WEB-M2M-004 | Falla sin cachear cuando el emisor responde mal            | unitaria | P0        | `ClientTokenError`; el siguiente pedido reintenta; sin secreto en logs                         | `client-token.test.ts`               |
| CP-WEB-M2M-005 | Renueva y reintenta una vez ante un token rechazado        | unitaria | P0        | Segundo envío con el token nuevo y el mismo body                                               | `client-token.test.ts`               |
| CP-WEB-M2M-006 | Un rechazo persistente del cliente es un error del BFF     | unitaria | P0        | `ClientTokenError` (`CLIENT_UNAUTHORIZED`, `CLIENT_SCOPE_MISSING` o `CLIENT_AUTH_UNAVAILABLE`) | `client-token.test.ts`               |
| CP-WEB-M2M-007 | No reintenta un 401 del usuario                            | unitaria | P0        | Una sola llamada; el token se conserva                                                         | `client-token.test.ts`               |
| CP-WEB-M2M-008 | Informa la IP en rutas de usuario sin tocar Authorization  | unitaria | P0        | `X-Teko-Client-Ip` y `X-Teko-Client-Token`; sin token, nada                                    | `client-token.test.ts`               |
| CP-WEB-M2M-009 | Cubre las 15 rutas previas y exige las variables           | unitaria | P0        | Las 15 usan el token; sin `GUARDIAN_*` el env no valida                                        | `backend-paths.test.ts, env.test.ts` |
| CP-WEB-M2M-010 | El proxy pone el token y nunca el JWT en rutas previas     | unitaria | P0        | `Authorization: Bearer <token de cliente>`                                                     | `backend-proxy.test.ts`              |
| CP-WEB-M2M-011 | Responde 503 con el emisor caído                           | unitaria | P0        | 503 sin llamar al backend                                                                      | `backend-proxy.test.ts`              |
| CP-WEB-M2M-012 | La renovación no cierra la sesión por un fallo del cliente | unitaria | P0        | 503 o `unavailable`; las cookies se conservan                                                  | `refresh.test.ts`                    |
| CP-WEB-M2M-013 | El login responde 503 con el emisor caído                  | unitaria | P0        | 503 sin llamar al backend                                                                      | `login/route.test.ts`                |
| CP-WEB-M2M-100 | Inicia sesión aunque el backend deje de aceptar el token   | e2e      | P0        | El login termina en `/admin`                                                                   | `e2e/client-auth.spec.ts`            |
