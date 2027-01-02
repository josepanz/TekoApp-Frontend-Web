# Informe de ejecución — e2e Playwright contra el backend real

| Campo          | Valor                                                                                                                                                                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2027-01-02 12:03                                                                                                                                                                                                                                                                             |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                                                                                                                         |
| Rama           | test/fix-stale-e2e                                                                                                                                                                                                                                                                           |
| Commit         | b2fe1aa                                                                                                                                                                                                                                                                                      |
| Entorno        | local: backend REAL de e2e (TekoApp-Backend `pnpm e2e:up/e2e:seed/e2e:serve`, http://localhost:3100) + build standalone de Next en localhost:3001 (`scripts/e2e-real/serve.mjs`), Chromium (Version 1.61.1), Node v22.16.0, win32. Claves RSA y secret leídos en el arranque, no commiteados |
| Comando exacto | `pnpm qa:e2e-real e2e/real/w4-4-cumplimiento.spec.ts` → `pnpm exec playwright test -c playwright.real.config.ts --reporter=html,json e2e/real/w4-4-cumplimiento.spec.ts`                                                                                                                     |
| Ejecutor       | ejecución local automatizada                                                                                                                                                                                                                                                                 |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 9       | 0        | 0        | 0     | 9     | 3.0 min  |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                 | CP-            | Caso                                                                                                                                                 | Estado | Duración | Reintentos |
| ------------------------------------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- | ---------- |
| `e2e/real/w4-4-cumplimiento.spec.ts` | CP-WEB-CMP-321 | W4-4 Cumplimiento › CP-WEB-CMP-321 la foto de la bitacora y la subida de portafolio exigen el consentimiento de imagen; sin foto no                  | PASÓ   | 30.6 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts` | CP-WEB-CMP-322 | W4-4 Cumplimiento › CP-WEB-CMP-322 consentimientos: pendientes por tipo, aceptar es idempotente y revocar el de otro usuario da 404                  | PASÓ   | 0.6 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts` | CP-WEB-CMP-323 | W4-4 Cumplimiento › CP-WEB-CMP-323 disclosure de IA: el dueño la declara, staff la ve en /admin/ai-disclosures y los demas no la retiran             | PASÓ   | 29.3 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts` | CP-WEB-CMP-324 | W4-4 Cumplimiento › CP-WEB-CMP-324 baja de cuenta por la UI: pedir, la sesion sigue valida, cancelar y volver a confirmar                            | PASÓ   | 4.9 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts` | CP-WEB-CMP-325 | W4-4 Cumplimiento › CP-WEB-CMP-325 baja de cuenta: una cuenta sin verificar se borra de inmediato y un servicio activo la bloquea, con mensaje claro | PASÓ   | 4.6 s    | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts` | CP-WEB-CMP-326 | W4-4 Cumplimiento › CP-WEB-CMP-326 analytics y roles exigen permiso: anonimo 401, sin permiso 403 y el admin del seed sigue viendo el dashboard      | PASÓ   | 45.9 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts` | CP-WEB-CMP-327 | W4-4 Cumplimiento › CP-WEB-CMP-327 el dashboard muestra la pantalla de sin acceso (no el error generico) ante 403                                    | PASÓ   | 11.4 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts` | CP-WEB-CMP-328 | W4-4 Cumplimiento › CP-WEB-CMP-328 matriz de errores del dashboard: 404, 409, 422 y 500 muestran el error de carga; 401 lleva al login               | PASÓ   | 44.1 s   | 0          |
| `e2e/real/w4-4-cumplimiento.spec.ts` | CP-WEB-SEC-331 | W4-4 Cumplimiento › CP-WEB-SEC-331 la Web responde con los headers de seguridad estaticos (la CSP en bloqueo se prueba en CP-WEB-SEC-332)            | PASÓ   | 1.2 s    | 0          |

### Escaneo a11y (axe, reglas serious/critical) por página visitada

| Página                                                 | Violaciones (reglas) | Detalle (regla / impacto, nodos) |
| ------------------------------------------------------ | -------------------- | -------------------------------- |
| `/admin`                                               | 0                    | —                                |
| `/admin/ai-disclosures`                                | 0                    | —                                |
| `/admin/services/2bd34227-a783-4955-abc9-7b21d127cadd` | 0                    | —                                |
| `/perfil`                                              | 0                    | —                                |
| `/pro/portafolio`                                      | 0                    | —                                |

## 3. Defectos encontrados

Ninguno. La rama corrige dos pruebas desactualizadas que había dejado pendientes el informe
`2027-01-02_e2e-real_s2-owasp-remaining.md`:

| Caso           | Causa                                                                                                                                                             | Corrección                                                                                                                                                                                                              |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CP-WEB-CMP-321 | Desde BE #114 la bitácora valida que las fotos sean subidas propias antes de pedir el consentimiento: la key inventada daba 400 en vez de 403 `CONSENT_REQUIRED`. | El profesional sube una imagen propia (`POST /uploads/image` por el BFF) y la bitácora usa esa key.                                                                                                                     |
| CP-WEB-CMP-325 | `registerViaApi` confirma el correo (el login lo exige), así que la cuenta no estaba `PENDING_VERIFICATION` y la baja quedaba `PENDING_DELETION`.                 | Helper `unverifiedAccountSession` del spec: registra y confirma, abre la sesión y vuelve la cuenta a `PENDING_VERIFICATION` por SQL en el Postgres e2e local (la sesión admite ese estado). La baja responde `DELETED`. |

## 4. Desvíos y observaciones

- Corrida acotada al spec afectado (`e2e/real/w4-4-cumplimiento.spec.ts`, 9 casos) con el filtro nuevo
  de `qa:e2e-real`; el resto de la suite no cambió en esta rama.
- Backend e2e de `TekoApp-Backend` en `origin/develop` (2897331) levantado en un worktree aparte: `E2E_BACKEND_DIR`/`QA_BACKEND_DIR` apuntan a ese worktree y
  `E2E_MAILHOG_URL=http://localhost:18025`.
- Segunda corrida con `E2E_REAL_SKIP_BUILD=1` (la primera, idéntica y también 9/9, se hizo con el árbol
  sin commitear y se descartó para que el informe cite el commit).
- Antes de la corrida, el healthcheck del backend e2e respondía 503 por `memory_heap` (umbral de heap con
  `ts-node`); no afecta a las pruebas y queda fuera de la ventana de logs de la corrida.
- Sin flakies ni reintentos.

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report-real/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report-real`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e-real.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e-real/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

**APROBADO.** 9/9 del spec de cumplimiento, incluidos CP-WEB-CMP-321 y CP-WEB-CMP-325; logs sin 5xx ni
errores no manejados.

## 7. Logs de servicios

| Servicio                 | Líneas | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                                  |
| ------------------------ | ------ | ----------- | --------------------------- | --- | ------------ | ---- | ------------------------------------------------------------------------ |
| backend                  | 31259  | 0 (FATAL 0) | 0                           | 0   | 0            | 21   | `test/qa/informes/artefactos/e2e-real/logs/backend.log`                  |
| docker-guardian-postgres | 2      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-guardian-postgres.log` |
| docker-guardian          | 0      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-guardian.log`          |
| docker-mailhog           | 4811   | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mailhog.log`           |
| docker-minio             | 0      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-minio.log`             |
| docker-mongo             | 1222   | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-mongo.log`             |
| docker-postgres          | 2      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-postgres.log`          |
| docker-redis             | 0      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e-real/logs/docker-redis.log`             |
| next                     | 357    | 0 (FATAL 0) | 0                           | 0   | 0            | 1    | `test/qa/informes/artefactos/e2e-real/logs/next.log`                     |

### Explicación de señales

_Sin señales bloqueantes._
