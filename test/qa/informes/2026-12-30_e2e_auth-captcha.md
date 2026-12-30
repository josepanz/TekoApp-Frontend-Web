# Informe de ejecución — e2e Playwright (fake-backend)

| Campo          | Valor                                                                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-30 18:20                                                                                                                                                                         |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                     |
| Rama           | feat/auth-captcha                                                                                                                                                                        |
| Commit         | 9383f65                                                                                                                                                                                  |
| Entorno        | local: fake-backend (`e2e/fake-backend/server.mjs`, puerto 4000) + build de producción de Next en 127.0.0.1:3001, Chromium (Version 1.61.1), Node v22.16.0, win32. No es el backend real |
| Comando exacto | `pnpm qa:e2e` → `pnpm exec playwright test --reporter=html,json`                                                                                                                         |
| Ejecutor       | ejecución local automatizada                                                                                                                                                             |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 26      | 0        | 0        | 0     | 26    | 2.4 min  |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                           | CP-             | Caso                                                                                                         | Estado | Duración | Reintentos |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------ | ------ | -------- | ---------- |
| `e2e/account-enumeration.spec.ts`              | CP-WEB-ENUM-011 | Cuentas sin enumeración › CP-WEB-ENUM-011 el registro pide revisar el correo, sin decir si la cuenta existía | PASÓ   | 1.4 s    | 0          |
| `e2e/account-enumeration.spec.ts`              | CP-WEB-ENUM-012 | Cuentas sin enumeración › CP-WEB-ENUM-012 "olvidé mi contraseña" confirma de forma neutra                    | PASÓ   | 0.4 s    | 0          |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-005  | Admin — Categorías › crea una categoría nueva y la ve en la tabla                                            | PASÓ   | 1.3 s    | 0          |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-006  | Admin — Categorías › oculta una categoría y luego la elimina                                                 | PASÓ   | 7.6 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-030  | Captcha › CP-WEB-CAP-030 apagado no hay widget y se ingresa igual                                            | PASÓ   | 0.4 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-031  | Captcha › CP-WEB-CAP-031 activo: cada intento de login usa un token nuevo                                    | PASÓ   | 8.2 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-032  | Captcha › CP-WEB-CAP-032 sin token muestra el pedido de verificación                                         | PASÓ   | 1.0 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-033  | Captcha › CP-WEB-CAP-033 con la verificación caída lo explica                                                | PASÓ   | 1.0 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-034  | Captcha › CP-WEB-CAP-034 el registro pasa el captcha hasta el backend                                        | PASÓ   | 0.7 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-035  | Captcha › CP-WEB-CAP-035 "olvidé mi contraseña" pasa el captcha por el proxy                                 | PASÓ   | 1.3 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-036  | Captcha › CP-WEB-CAP-036 el login con widget no tiene violaciones serias de accesibilidad                    | PASÓ   | 1.6 s    | 0          |
| `e2e/client-solicitar.spec.ts`                 | CP-WEB-E2E-007  | Cliente — Solicitar servicio › solicita un servicio y lo ve reflejado en Mis servicios                       | PASÓ   | 2.7 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-001  | Login › redirige a /login si no hay sesión                                                                   | PASÓ   | 0.2 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-002  | Login › inicia sesión, entra al panel de administración y ve el Resumen con datos reales del backend (fake)  | PASÓ   | 0.4 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-003  | Login › muestra un error si las credenciales son inválidas                                                   | PASÓ   | 0.3 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-004  | Login › navega a Usuarios dentro del panel de administración y ve la tabla paginada, luego cierra sesión     | PASÓ   | 0.9 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-008  | Pagos › reembolsa un pago desde el panel de administración                                                   | PASÓ   | 1.0 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-009  | Pagos › cancela un pago propio desde Mis pagos                                                               | PASÓ   | 0.9 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-010  | Pagos › deja una propina desde el detalle de un pago propio                                                  | PASÓ   | 0.9 s    | 0          |
| `e2e/professional-verification-funnel.spec.ts` | CP-WEB-E2E-011  | Postulación → verificación de profesional › postula, queda pendiente y el staff la verifica                  | PASÓ   | 2.2 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-012  | Colas de revisión › aprueba un documento pendiente en la cola de revisión                                    | PASÓ   | 0.9 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-013  | Colas de revisión › rechaza una foto de portafolio pendiente con un motivo                                   | PASÓ   | 0.8 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-020  | Dispositivos › lista las sesiones, cierra una y cierra las demás                                             | PASÓ   | 1.8 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-021  | Dispositivos › el diálogo se maneja con teclado y devuelve el foco                                           | PASÓ   | 0.7 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-022  | Dispositivos › cerrar la sesión de este dispositivo lleva al login                                           | PASÓ   | 0.9 s    | 0          |
| `e2e/smoke.spec.ts`                            | CP-WEB-E2E-014  | la homepage carga y muestra la marca TekoApp                                                                 | PASÓ   | 0.2 s    | 0          |

## 3. Defectos encontrados

Ninguno.

## 4. Desvíos y observaciones

- El widget es el doble servido por el fake-backend (`e2e/fake-backend/captcha.mjs`); no se usa el servidor real.
- Una primera corrida no llegó a ejecutar casos: el build superó los 180 s de `webServer` en el equipo local. Se repitió sin cambios.
- Regresión visual (`playwright test -c playwright.visual.config.ts -g "(login|register)(-captcha)?$"`, CP-WEB-CAP-040): las baselines de login y registro sin captcha no cambiaron; se agregaron 8 con el widget simulado (móvil y escritorio, claro y oscuro). No se corrió el resto del catálogo visual.
- Los WARN de `next.log` son los rechazos de login esperados, el aviso de pasarela sin configurar y 2 lecturas de `captcha-config` que superaron 2 s al arrancar la corrida (la Web sigue con el captcha apagado y reintenta). No se reprodujeron en 120 pedidos seguidos a `/login` con la caché desactivada (p95 30 ms).

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

**APROBADO**: 26 de 26 casos en verde; el único 5xx es el caso negativo CP-WEB-CAP-033.

## 7. Logs de servicios

| Servicio     | Líneas | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                 |
| ------------ | ------ | ----------- | --------------------------- | --- | ------------ | ---- | ------------------------------------------------------- |
| fake-backend | 1      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e/logs/fake-backend.log` |
| next         | 391    | 0 (FATAL 0) | 0                           | 1   | 0            | 7    | `test/qa/informes/artefactos/e2e/logs/next.log`         |

**next** — primeras 1 líneas de error:

```text
{"timestamp":"2026-12-30T21:23:06.264Z","level":"warn","message":"Login fallido","requestId":"5f064322-e726-41d9-898d-f9e73271b240","email":"ana@tekoapp.com.py","status":503}
```

**Señales bloqueantes** (5xx o errores no manejados) en: next. Con todos los tests en verde esto impide el veredicto APROBADO salvo que cada una quede explicada abajo y mapeada a un CP negativo esperado (o registrada como DEF).

### Explicación de señales

El 503 de "Login fallido" es la respuesta `CAPTCHA_UNAVAILABLE` que provoca CP-WEB-CAP-033 (esperado).
