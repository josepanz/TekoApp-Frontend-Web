# Informe de ejecución — e2e Playwright (fake-backend)

| Campo          | Valor                                                                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-31 02:49                                                                                                                                                                         |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                     |
| Rama           | chore/captcha-widget-1.14                                                                                                                                                                |
| Commit         | d5f7b19                                                                                                                                                                                  |
| Entorno        | local: fake-backend (`e2e/fake-backend/server.mjs`, puerto 4000) + build de producción de Next en 127.0.0.1:3001, Chromium (Version 1.61.1), Node v22.16.0, win32. No es el backend real |
| Comando exacto | `pnpm qa:e2e` → `pnpm exec playwright test --reporter=html,json`                                                                                                                         |
| Ejecutor       | ejecución local automatizada                                                                                                                                                             |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 33      | 0        | 0        | 0     | 33    | 1.2 min  |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                           | CP-             | Caso                                                                                                         | Estado | Duración | Reintentos |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------ | ------ | -------- | ---------- |
| `e2e/account-enumeration.spec.ts`              | CP-WEB-ENUM-011 | Cuentas sin enumeración › CP-WEB-ENUM-011 el registro pide revisar el correo, sin decir si la cuenta existía | PASÓ   | 5.1 s    | 0          |
| `e2e/account-enumeration.spec.ts`              | CP-WEB-ENUM-012 | Cuentas sin enumeración › CP-WEB-ENUM-012 "olvidé mi contraseña" confirma de forma neutra                    | PASÓ   | 0.4 s    | 0          |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-005  | Admin — Categorías › crea una categoría nueva y la ve en la tabla                                            | PASÓ   | 1.2 s    | 0          |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-006  | Admin — Categorías › oculta una categoría y luego la elimina                                                 | PASÓ   | 1.1 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-030  | Captcha › CP-WEB-CAP-030 apagado no hay widget y se ingresa igual                                            | PASÓ   | 0.4 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-031  | Captcha › CP-WEB-CAP-031 activo: cada intento de login usa un token nuevo                                    | PASÓ   | 1.5 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-032  | Captcha › CP-WEB-CAP-032 sin token muestra el pedido de verificación                                         | PASÓ   | 0.7 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-033  | Captcha › CP-WEB-CAP-033 con la verificación caída lo explica                                                | PASÓ   | 0.7 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-034  | Captcha › CP-WEB-CAP-034 el registro pasa el captcha hasta el backend                                        | PASÓ   | 0.7 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-035  | Captcha › CP-WEB-CAP-035 "olvidé mi contraseña" pasa el captcha por el proxy                                 | PASÓ   | 0.6 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-036  | Captcha › CP-WEB-CAP-036 el login con widget no tiene violaciones serias de accesibilidad                    | PASÓ   | 5.1 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-037  | Captcha › CP-WEB-CAP-037 en modo host la CSP deja cargar el proveedor en la página                           | PASÓ   | 1.5 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-038  | Captcha › CP-WEB-CAP-038 modo host: el proveedor sigue el tema de la app y ocupa el ancho                    | PASÓ   | 1.2 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-039  | Captcha › CP-WEB-CAP-039 modo host: el proveedor sigue el idioma de la app                                   | PASÓ   | 1.5 s    | 0          |
| `e2e/client-solicitar.spec.ts`                 | CP-WEB-E2E-007  | Cliente — Solicitar servicio › solicita un servicio y lo ve reflejado en Mis servicios                       | PASÓ   | 2.8 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-001  | Login › redirige a /login si no hay sesión                                                                   | PASÓ   | 0.2 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-002  | Login › inicia sesión, entra al panel de administración y ve el Resumen con datos reales del backend (fake)  | PASÓ   | 0.4 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-003  | Login › muestra un error si las credenciales son inválidas                                                   | PASÓ   | 0.3 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-004  | Login › navega a Usuarios dentro del panel de administración y ve la tabla paginada, luego cierra sesión     | PASÓ   | 1.1 s    | 0          |
| `e2e/mfa.spec.ts`                              | CP-WEB-MFA-020  | Login con verificación en dos pasos › pide el código, avisa si es inválido y entra con el correcto           | PASÓ   | 0.8 s    | 0          |
| `e2e/mfa.spec.ts`                              | CP-WEB-MFA-021  | Login con verificación en dos pasos › entra con un código de recuperación                                    | PASÓ   | 0.4 s    | 0          |
| `e2e/mfa.spec.ts`                              | CP-WEB-MFA-022  | Login con verificación en dos pasos › con el desafío vencido vuelve a pedir la contraseña                    | PASÓ   | 0.4 s    | 0          |
| `e2e/mfa.spec.ts`                              | CP-WEB-MFA-023  | Seguridad del perfil › activa, muestra los códigos una vez y desactiva                                       | PASÓ   | 1.5 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-008  | Pagos › reembolsa un pago desde el panel de administración                                                   | PASÓ   | 1.0 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-009  | Pagos › cancela un pago propio desde Mis pagos                                                               | PASÓ   | 0.9 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-010  | Pagos › deja una propina desde el detalle de un pago propio                                                  | PASÓ   | 1.1 s    | 0          |
| `e2e/professional-verification-funnel.spec.ts` | CP-WEB-E2E-011  | Postulación → verificación de profesional › postula, queda pendiente y el staff la verifica                  | PASÓ   | 2.3 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-012  | Colas de revisión › aprueba un documento pendiente en la cola de revisión                                    | PASÓ   | 1.0 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-013  | Colas de revisión › rechaza una foto de portafolio pendiente con un motivo                                   | PASÓ   | 0.8 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-020  | Dispositivos › lista las sesiones, cierra una y cierra las demás                                             | PASÓ   | 1.7 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-021  | Dispositivos › el diálogo se maneja con teclado y devuelve el foco                                           | PASÓ   | 0.8 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-022  | Dispositivos › cerrar la sesión de este dispositivo lleva al login                                           | PASÓ   | 0.8 s    | 0          |
| `e2e/smoke.spec.ts`                            | CP-WEB-E2E-014  | la homepage carga y muestra la marca TekoApp                                                                 | PASÓ   | 0.2 s    | 0          |

## 3. Defectos encontrados

Ninguno.

## 4. Desvíos y observaciones

- Sin omitidos ni flaky.
- Casos nuevos: CP-WEB-CAP-038 (tema y ancho) y 039 (idioma) en modo host.
- Turnstile es un doble (`e2e/turnstile-stub.ts`): se verifica qué opciones recibe (`theme`, `size`, `language`), no el dibujo real del proveedor ni su ancho mínimo.
- Las pantallas de ingreso no tienen selector de tema: CP-WEB-CAP-038 lo cambia desde otra pestaña.

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

**APROBADO**: 33 de 33; la única señal de log está explicada en la sección 7.

## 7. Logs de servicios

| Servicio     | Líneas | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                 |
| ------------ | ------ | ----------- | --------------------------- | --- | ------------ | ---- | ------------------------------------------------------- |
| fake-backend | 1      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e/logs/fake-backend.log` |
| next         | 486    | 0 (FATAL 0) | 0                           | 1   | 0            | 6    | `test/qa/informes/artefactos/e2e/logs/next.log`         |

**next** — primeras 1 líneas de error:

```text
{"timestamp":"2026-12-31T05:50:22.765Z","level":"warn","message":"Login fallido","requestId":"1b4b5f46-a9af-4660-b3d8-c3901e2b7252","email":"ana@tekoapp.com.py","status":503}
```

**Señales bloqueantes** (5xx o errores no manejados) en: next. Con todos los tests en verde esto impide el veredicto APROBADO salvo que cada una quede explicada abajo y mapeada a un CP negativo esperado (o registrada como DEF).

### Explicación de señales

- `Login fallido` 503 en `next`: esperado por CP-WEB-CAP-033 (el fake-backend responde `CAPTCHA_UNAVAILABLE`).
