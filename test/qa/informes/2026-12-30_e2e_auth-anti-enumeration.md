# Informe de ejecución — e2e Playwright (fake-backend)

| Campo          | Valor                                                                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-30 17:08                                                                                                                                                                         |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                     |
| Rama           | feat/auth-anti-enumeration                                                                                                                                                               |
| Commit         | 759af8e                                                                                                                                                                                  |
| Entorno        | local: fake-backend (`e2e/fake-backend/server.mjs`, puerto 4000) + build de producción de Next en 127.0.0.1:3001, Chromium (Version 1.61.1), Node v22.16.0, win32. No es el backend real |
| Comando exacto | `pnpm qa:e2e` → `pnpm exec playwright test --reporter=html,json`                                                                                                                         |
| Ejecutor       | ejecución local automatizada                                                                                                                                                             |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 19      | 0        | 0        | 0     | 19    | 1.2 min  |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                           | CP-             | Caso                                                                                                         | Estado | Duración | Reintentos |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------ | ------ | -------- | ---------- |
| `e2e/account-enumeration.spec.ts`              | CP-WEB-ENUM-011 | Cuentas sin enumeración › CP-WEB-ENUM-011 el registro pide revisar el correo, sin decir si la cuenta existía | PASÓ   | 0.7 s    | 0          |
| `e2e/account-enumeration.spec.ts`              | CP-WEB-ENUM-012 | Cuentas sin enumeración › CP-WEB-ENUM-012 "olvidé mi contraseña" confirma de forma neutra                    | PASÓ   | 0.4 s    | 0          |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-005  | Admin — Categorías › crea una categoría nueva y la ve en la tabla                                            | PASÓ   | 1.4 s    | 0          |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-006  | Admin — Categorías › oculta una categoría y luego la elimina                                                 | PASÓ   | 1.2 s    | 0          |
| `e2e/client-solicitar.spec.ts`                 | CP-WEB-E2E-007  | Cliente — Solicitar servicio › solicita un servicio y lo ve reflejado en Mis servicios                       | PASÓ   | 2.7 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-001  | Login › redirige a /login si no hay sesión                                                                   | PASÓ   | 0.2 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-002  | Login › inicia sesión, entra al panel de administración y ve el Resumen con datos reales del backend (fake)  | PASÓ   | 0.4 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-003  | Login › muestra un error si las credenciales son inválidas                                                   | PASÓ   | 0.3 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-004  | Login › navega a Usuarios dentro del panel de administración y ve la tabla paginada, luego cierra sesión     | PASÓ   | 0.9 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-008  | Pagos › reembolsa un pago desde el panel de administración                                                   | PASÓ   | 0.9 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-009  | Pagos › cancela un pago propio desde Mis pagos                                                               | PASÓ   | 0.9 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-010  | Pagos › deja una propina desde el detalle de un pago propio                                                  | PASÓ   | 1.0 s    | 0          |
| `e2e/professional-verification-funnel.spec.ts` | CP-WEB-E2E-011  | Postulación → verificación de profesional › postula, queda pendiente y el staff la verifica                  | PASÓ   | 2.3 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-012  | Colas de revisión › aprueba un documento pendiente en la cola de revisión                                    | PASÓ   | 0.9 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-013  | Colas de revisión › rechaza una foto de portafolio pendiente con un motivo                                   | PASÓ   | 1.0 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-020  | Dispositivos › lista las sesiones, cierra una y cierra las demás                                             | PASÓ   | 1.8 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-021  | Dispositivos › el diálogo se maneja con teclado y devuelve el foco                                           | PASÓ   | 0.8 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-022  | Dispositivos › cerrar la sesión de este dispositivo lleva al login                                           | PASÓ   | 0.9 s    | 0          |
| `e2e/smoke.spec.ts`                            | CP-WEB-E2E-014  | la homepage carga y muestra la marca TekoApp                                                                 | PASÓ   | 0.2 s    | 0          |

## 3. Defectos encontrados

Ninguno.

## 4. Desvíos y observaciones

- Los 2 `WARN` de Next corresponden a logins rechazados a propósito (CP-WEB-ENUM-010).
- Fuera de este informe se corrieron contra el backend real (rama `feat/auth-anti-enumeration`, con cambios aún sin commitear en ese momento) los specs `s2-*`, `m1-auth` y `onboarding-profesional`: 30 de 31 pasaron y `CP-WEB-ENUM-013` falló por un error del propio test (leía el enlace ya reemplazado); corregido, volvió a correr junto con `CP-WEB-AUTH-106` y ambos pasaron.
- El resto de los specs reales (M2..M8, W3b, W4, W5) no se corrió: comparten el helper de registro actualizado.
- `types.generated.ts`: se trasplantaron solo los bloques de auth y onboarding desde una generación real; la regeneración completa traía cambios ajenos (`payment_collected`) que rompen el chequeo de tipos.

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

**APROBADO CON OBSERVACIONES**: la suite contra el fake-backend pasa completa; la cobertura contra el backend real fue parcial (ver sección 4).

## 7. Logs de servicios

| Servicio     | Líneas | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                 |
| ------------ | ------ | ----------- | --------------------------- | --- | ------------ | ---- | ------------------------------------------------------- |
| fake-backend | 1      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e/logs/fake-backend.log` |
| next         | 352    | 0 (FATAL 0) | 0                           | 0   | 0            | 2    | `test/qa/informes/artefactos/e2e/logs/next.log`         |

### Explicación de señales

_Sin señales bloqueantes._
