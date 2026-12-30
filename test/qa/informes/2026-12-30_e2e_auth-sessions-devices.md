# Informe de ejecución — e2e Playwright (fake-backend)

| Campo          | Valor                                                                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-30 14:06                                                                                                                                                                         |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                     |
| Rama           | feat/auth-sessions-devices                                                                                                                                                               |
| Commit         | 781291b                                                                                                                                                                                  |
| Entorno        | local: fake-backend (`e2e/fake-backend/server.mjs`, puerto 4000) + build de producción de Next en 127.0.0.1:3001, Chromium (Version 1.61.1), Node v22.16.0, win32. No es el backend real |
| Comando exacto | `pnpm qa:e2e` → `pnpm exec playwright test --reporter=html,json`                                                                                                                         |
| Ejecutor       | ejecución local automatizada                                                                                                                                                             |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 17      | 0        | 0        | 0     | 17    | 2.2 min  |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                           | CP-            | Caso                                                                                                        | Estado | Duración | Reintentos |
| ---------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------- | ------ | -------- | ---------- |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-005 | Admin — Categorías › crea una categoría nueva y la ve en la tabla                                           | PASÓ   | 22.5 s   | 0          |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-006 | Admin — Categorías › oculta una categoría y luego la elimina                                                | PASÓ   | 2.3 s    | 0          |
| `e2e/client-solicitar.spec.ts`                 | CP-WEB-E2E-007 | Cliente — Solicitar servicio › solicita un servicio y lo ve reflejado en Mis servicios                      | PASÓ   | 10.5 s   | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-001 | Login › redirige a /login si no hay sesión                                                                  | PASÓ   | 2.3 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-002 | Login › inicia sesión, entra al panel de administración y ve el Resumen con datos reales del backend (fake) | PASÓ   | 1.3 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-003 | Login › muestra un error si las credenciales son inválidas                                                  | PASÓ   | 1.7 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-004 | Login › navega a Usuarios dentro del panel de administración y ve la tabla paginada, luego cierra sesión    | PASÓ   | 1.4 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-008 | Pagos › reembolsa un pago desde el panel de administración                                                  | PASÓ   | 1.9 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-009 | Pagos › cancela un pago propio desde Mis pagos                                                              | PASÓ   | 1.3 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-010 | Pagos › deja una propina desde el detalle de un pago propio                                                 | PASÓ   | 1.7 s    | 0          |
| `e2e/professional-verification-funnel.spec.ts` | CP-WEB-E2E-011 | Postulación → verificación de profesional › postula, queda pendiente y el staff la verifica                 | PASÓ   | 3.3 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-012 | Colas de revisión › aprueba un documento pendiente en la cola de revisión                                   | PASÓ   | 1.4 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-013 | Colas de revisión › rechaza una foto de portafolio pendiente con un motivo                                  | PASÓ   | 1.3 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-020 | Dispositivos › lista las sesiones, cierra una y cierra las demás                                            | PASÓ   | 2.5 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-021 | Dispositivos › el diálogo se maneja con teclado y devuelve el foco                                          | PASÓ   | 1.2 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-022 | Dispositivos › cerrar la sesión de este dispositivo lleva al login                                          | PASÓ   | 1.2 s    | 0          |
| `e2e/smoke.spec.ts`                            | CP-WEB-E2E-014 | la homepage carga y muestra la marca TekoApp                                                                | PASÓ   | 0.3 s    | 0          |

## 3. Defectos encontrados

Ninguno.

## 4. Desvíos y observaciones

- El backend de sesiones se desarrolla en paralelo: todo se probó contra dobles (MSW y fake-backend) que siguen el contrato de `openspec/specs/sessions-and-devices.md`. Falta la prueba contra el backend real.
- `backend-proxy.test.ts` falla si Vitest arranca desde una ruta con la unidad en minúscula (`c:\...`): el mock no engancha. Es ajeno a este cambio; desde `C:\...` pasa.
- Regresión visual de la pantalla nueva: `pnpm exec playwright test -c playwright.visual.config.ts -g perfil-sesiones` → 9/9 (setup, 4 a11y, 4 capturas en 390×844 y 1440×900, claro y oscuro). Baselines nuevas en `e2e/visual/__screenshots__/perfil-sesiones-*.png`; no se corrió el resto de la suite visual.
- Los 2 `WARN` de Next no son errores ni respuestas 5xx.

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

APROBADO CON OBSERVACIONES: suite en verde y sin errores en los logs; falta validar contra el backend real.

## 7. Logs de servicios

| Servicio     | Líneas | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                 |
| ------------ | ------ | ----------- | --------------------------- | --- | ------------ | ---- | ------------------------------------------------------- |
| fake-backend | 1      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e/logs/fake-backend.log` |
| next         | 355    | 0 (FATAL 0) | 0                           | 0   | 0            | 2    | `test/qa/informes/artefactos/e2e/logs/next.log`         |

### Explicación de señales

_Sin señales bloqueantes._
