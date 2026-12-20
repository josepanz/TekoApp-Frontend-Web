# CP-SEC — Headers de seguridad (W4, opcional)

Oleada W4. `next.config.ts` aplica los headers de `src/lib/security-headers.ts`. Formato según `openspec/ecosystem/qa-doc-standard.md` §2.

## Defectos y observaciones

- **Decisión documentada:** la CSP queda en `Content-Security-Policy-Report-Only`: Next inyecta scripts y estilos inline sin nonce y los orígenes del iframe de checkout y del WebSocket se conocen en runtime; una CSP enforced estricta podría romper pantallas sin que las pruebas lo detecten. Endurecerla (nonce, orígenes exactos) es una decisión pendiente. Enforced: nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy y HSTS.

## Casos

### CP-WEB-SEC-331 — la Web responde con los headers de seguridad y la CSP en Report-Only

| Campo              | Contenido                                                                                                                                                                                                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-SEC-331                                                                                                                                                                                                                                                                                  |
| Título             | la Web responde con los headers de seguridad y la CSP en Report-Only                                                                                                                                                                                                                            |
| Tipo / Nivel       | e2e (backend real, UI) + a11y                                                                                                                                                                                                                                                                   |
| Prioridad          | P2                                                                                                                                                                                                                                                                                              |
| Trazabilidad       | W4 headers de seguridad                                                                                                                                                                                                                                                                         |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w4-ratings-tracking-cumplimiento`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado, compliance y admin; datos únicos por corrida (`RUN`). |
| Pasos              | 1. `GET /login` y `GET /api/health`.<br>2. Leer los headers de respuesta.                                                                                                                                                                                                                       |
| Datos de prueba    | —                                                                                                                                                                                                                                                                                               |
| Resultado esperado | Headers presentes; `Content-Security-Policy-Report-Only` con `frame-ancestors 'none'`; no existe `Content-Security-Policy`.                                                                                                                                                                     |
| Automatizado en    | `e2e/real/w4-4-cumplimiento.spec.ts` — `CP-WEB-SEC-331`; unitaria `src/lib/security-headers.test.ts`                                                                                                                                                                                            |
