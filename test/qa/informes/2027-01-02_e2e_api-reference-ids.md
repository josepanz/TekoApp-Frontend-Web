# Informe de ejecución — e2e Playwright (fake-backend)

| Campo          | Valor                                                                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2027-01-02 15:56                                                                                                                                                                         |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                     |
| Rama           | refactor/api-reference-ids                                                                                                                                                               |
| Commit         | 4dc2451 (árbol con cambios sin commitear)                                                                                                                                                |
| Entorno        | local: fake-backend (`e2e/fake-backend/server.mjs`, puerto 4000) + build de producción de Next en 127.0.0.1:3001, Chromium (Version 1.61.1), Node v22.16.0, win32. No es el backend real |
| Comando exacto | `pnpm qa:e2e` → `pnpm exec playwright test --reporter=html,json`                                                                                                                         |
| Ejecutor       | ejecución local automatizada                                                                                                                                                             |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Flaky | Total | Duración |
| ------- | -------- | -------- | ----- | ----- | -------- |
| 44      | 0        | 0        | 0     | 44    | 52.7 s   |

Cobertura: No aplica en e2e.

Exit code del runner: 0.

## 2. Resultados por spec y caso

| Spec                                           | CP-             | Caso                                                                                                         | Estado | Duración | Reintentos |
| ---------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------ | ------ | -------- | ---------- |
| `e2e/account-enumeration.spec.ts`              | CP-WEB-ENUM-011 | Cuentas sin enumeración › CP-WEB-ENUM-011 el registro pide revisar el correo, sin decir si la cuenta existía | PASÓ   | 0.6 s    | 0          |
| `e2e/account-enumeration.spec.ts`              | CP-WEB-ENUM-012 | Cuentas sin enumeración › CP-WEB-ENUM-012 "olvidé mi contraseña" confirma de forma neutra                    | PASÓ   | 0.4 s    | 0          |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-005  | Admin — Categorías › crea una categoría nueva y la ve en la tabla                                            | PASÓ   | 1.0 s    | 0          |
| `e2e/admin-categories.spec.ts`                 | CP-WEB-E2E-006  | Admin — Categorías › oculta una categoría y luego la elimina                                                 | PASÓ   | 1.1 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-030  | Captcha › CP-WEB-CAP-030 apagado no hay widget y se ingresa igual                                            | PASÓ   | 0.3 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-031  | Captcha › CP-WEB-CAP-031 activo: cada intento de login usa un token nuevo                                    | PASÓ   | 0.7 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-032  | Captcha › CP-WEB-CAP-032 sin token muestra el pedido de verificación                                         | PASÓ   | 0.3 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-033  | Captcha › CP-WEB-CAP-033 con la verificación caída lo explica                                                | PASÓ   | 0.6 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-034  | Captcha › CP-WEB-CAP-034 el registro pasa el captcha hasta el backend                                        | PASÓ   | 0.6 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-035  | Captcha › CP-WEB-CAP-035 "olvidé mi contraseña" pasa el captcha por el proxy                                 | PASÓ   | 0.6 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-036  | Captcha › CP-WEB-CAP-036 el login con widget no tiene violaciones serias de accesibilidad                    | PASÓ   | 0.9 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-037  | Captcha › CP-WEB-CAP-037 en modo host la CSP deja cargar el proveedor en la página                           | PASÓ   | 1.3 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-038  | Captcha › CP-WEB-CAP-038 modo host: el proveedor sigue el tema de la app y ocupa el ancho                    | PASÓ   | 1.0 s    | 0          |
| `e2e/captcha.spec.ts`                          | CP-WEB-CAP-039  | Captcha › CP-WEB-CAP-039 modo host: el proveedor sigue el idioma de la app                                   | PASÓ   | 0.9 s    | 0          |
| `e2e/client-auth.spec.ts`                      | CP-WEB-M2M-100  | CP-WEB-M2M-100 inicia sesión aunque el backend haya dejado de aceptar el token cacheado                      | PASÓ   | 0.4 s    | 0          |
| `e2e/client-solicitar.spec.ts`                 | CP-WEB-E2E-007  | Cliente — Solicitar servicio › solicita un servicio y lo ve reflejado en Mis servicios                       | PASÓ   | 2.6 s    | 0          |
| `e2e/command-palette.spec.ts`                  | —               | Admin — Paleta de búsqueda › navega a una pantalla solo con el teclado y la recuerda                         | PASÓ   | 0.8 s    | 0          |
| `e2e/command-palette.spec.ts`                  | —               | Admin — Paleta de búsqueda › abre el alta de categoría y deja el foco en el formulario                       | PASÓ   | 0.5 s    | 0          |
| `e2e/command-palette.spec.ts`                  | —               | Admin — Paleta de búsqueda › abre «Nueva promoción» en su pantalla y limpia la URL al cerrar                 | PASÓ   | 0.7 s    | 0          |
| `e2e/command-palette.spec.ts`                  | —               | Admin — Paleta de búsqueda › abre «Nuevo rol» en su pantalla y limpia la URL al cerrar                       | PASÓ   | 0.7 s    | 0          |
| `e2e/command-palette.spec.ts`                  | —               | Admin — Paleta de búsqueda › abre «Nueva notificación» en su pantalla y limpia la URL al cerrar              | PASÓ   | 0.7 s    | 0          |
| `e2e/command-palette.spec.ts`                  | —               | Admin — Paleta de búsqueda › abre las solicitudes de reembolso filtradas por pendientes                      | PASÓ   | 0.8 s    | 0          |
| `e2e/command-palette.spec.ts`                  | —               | Admin — Paleta de búsqueda › busca un usuario y abre su detalle                                              | PASÓ   | 0.8 s    | 0          |
| `e2e/command-palette.spec.ts`                  | —               | Admin — Paleta de búsqueda › no tiene violaciones de accesibilidad con la paleta abierta                     | PASÓ   | 1.2 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-001  | Login › redirige a /login si no hay sesión                                                                   | PASÓ   | 0.2 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-002  | Login › inicia sesión, entra al panel de administración y ve el Resumen con datos reales del backend (fake)  | PASÓ   | 0.4 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-003  | Login › muestra un error si las credenciales son inválidas                                                   | PASÓ   | 0.3 s    | 0          |
| `e2e/login.spec.ts`                            | CP-WEB-E2E-004  | Login › navega a Usuarios dentro del panel de administración y ve la tabla paginada, luego cierra sesión     | PASÓ   | 0.8 s    | 0          |
| `e2e/mfa.spec.ts`                              | CP-WEB-MFA-020  | Login con verificación en dos pasos › pide el código, avisa si es inválido y entra con el correcto           | PASÓ   | 0.8 s    | 0          |
| `e2e/mfa.spec.ts`                              | CP-WEB-MFA-021  | Login con verificación en dos pasos › entra con un código de recuperación                                    | PASÓ   | 0.4 s    | 0          |
| `e2e/mfa.spec.ts`                              | CP-WEB-MFA-022  | Login con verificación en dos pasos › con el desafío vencido vuelve a pedir la contraseña                    | PASÓ   | 0.3 s    | 0          |
| `e2e/mfa.spec.ts`                              | CP-WEB-MFA-023  | Seguridad del perfil › activa, muestra los códigos una vez y desactiva                                       | PASÓ   | 1.3 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-008  | Pagos › reembolsa un pago desde el panel de administración                                                   | PASÓ   | 0.9 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-009  | Pagos › cancela un pago propio desde Mis pagos                                                               | PASÓ   | 0.9 s    | 0          |
| `e2e/payments.spec.ts`                         | CP-WEB-E2E-010  | Pagos › deja una propina desde el detalle de un pago propio                                                  | PASÓ   | 1.0 s    | 0          |
| `e2e/privacy.spec.ts`                          | CP-WEB-LEG-100  | CP-WEB-LEG-100 muestra la política vigente sin iniciar sesión                                                | PASÓ   | 0.2 s    | 0          |
| `e2e/privacy.spec.ts`                          | CP-WEB-LEG-101  | CP-WEB-LEG-101 abre la plantilla de ejemplo sin iniciar sesión                                               | PASÓ   | 0.2 s    | 0          |
| `e2e/professional-verification-funnel.spec.ts` | CP-WEB-E2E-011  | Postulación → verificación de profesional › postula, queda pendiente y el staff la verifica                  | PASÓ   | 2.1 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-012  | Colas de revisión › aprueba un documento pendiente en la cola de revisión                                    | PASÓ   | 0.8 s    | 0          |
| `e2e/review-queues.spec.ts`                    | CP-WEB-E2E-013  | Colas de revisión › rechaza una foto de portafolio pendiente con un motivo                                   | PASÓ   | 0.8 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-020  | Dispositivos › lista las sesiones, cierra una y cierra las demás                                             | PASÓ   | 1.6 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-021  | Dispositivos › el diálogo se maneja con teclado y devuelve el foco                                           | PASÓ   | 0.7 s    | 0          |
| `e2e/sessions.spec.ts`                         | CP-WEB-SES-022  | Dispositivos › cerrar la sesión de este dispositivo lleva al login                                           | PASÓ   | 0.9 s    | 0          |
| `e2e/smoke.spec.ts`                            | CP-WEB-E2E-014  | la homepage carga y muestra la marca TekoApp                                                                 | PASÓ   | 0.2 s    | 0          |

## 3. Defectos encontrados

Ninguno.

## 4. Desvíos y observaciones

- Contexto: migración al contrato del backend que expone solo `referenceId` (UUID). El fake-backend
  (`e2e/fake-backend/server.mjs` y `visual-w3b.mjs`) se adaptó al contrato nuevo: categorías `cat-ref-N`, rutas
  de profesionales y de categorías por referenceId, `GET /categories/:referenceId[/stats]`, pagos y servicios con
  `userReferenceId`/`professionalReferenceId`, sin `id` numérico en las respuestas.
- Carrera en `command-palette.spec.ts` («navega a una pantalla solo con el teclado y la recuerda»): en dos corridas
  previas completas falló siempre que corría después de `admin-categories.spec.ts` (aislado pasaba). La traza
  mostró que la URL cambia a `/admin/categories` antes de que termine la animación de cierre de la paleta; el
  `Ctrl+K` siguiente llegaba con la paleta abierta, que no se vuelve a montar y conserva la búsqueda anterior (sin
  el grupo «Recientes»). Se agregó la espera de que la paleta se cierre antes de reabrirla. No es un defecto de
  la app: reabrir durante el cierre mantiene el estado del diálogo. Con el ajuste, 44/44 en la corrida final.
- `e2e/real/*` adaptados al contrato (altas con `categoryReferenceId`, rutas de profesionales/reseñas por
  referenceId, `userReferenceId` en calificaciones); no se corrieron en esta ejecución (necesitan el stack e2e real).
- Regresión visual (`pnpm test:visual`, aparte de esta corrida): 312 de 333 en verde. En la rama base (`c11390f`)
  ya fallan 19 capturas (baselines desactualizadas: menú lateral y pantallas posteriores). Este cambio suma
  `admin-payment-detalle` móvil claro/oscuro: sin nombre de cliente/profesional se muestra la referencia
  abreviada (`#a1b2c3d4`) en vez de `#1`, y la línea crece 20 px. No se actualizaron baselines.

## 5. Evidencia

- Reporte HTML de Playwright: `test/qa/informes/artefactos/playwright-report/index.html` (abrir con `pnpm exec playwright show-report test/qa/informes/artefactos/playwright-report`; ignorado por git).
- JSON crudo: `test/qa/informes/artefactos/e2e.json` (ignorado por git).
- Trazas/capturas de fallos: `test-results/` (ignorado por git).
- Logs de servicios: `test/qa/informes/artefactos/e2e/logs/` (ignorado por git; resumen en la sección 7).

## 6. Veredicto

**APROBADO CON OBSERVACIONES.** 44 de 44 casos en verde; el único 5xx del log está explicado (caso negativo
esperado). Observaciones: el ajuste de la carrera en la paleta y las baselines visuales sin actualizar (sección 4).

## 7. Logs de servicios

| Servicio     | Líneas | ERROR/FATAL | de ellos HTTP 4xx manejados | 5xx | No manejados | WARN | Archivo                                                 |
| ------------ | ------ | ----------- | --------------------------- | --- | ------------ | ---- | ------------------------------------------------------- |
| fake-backend | 1      | 0 (FATAL 0) | 0                           | 0   | 0            | 0    | `test/qa/informes/artefactos/e2e/logs/fake-backend.log` |
| next         | 628    | 0 (FATAL 0) | 0                           | 1   | 0            | 6    | `test/qa/informes/artefactos/e2e/logs/next.log`         |

**next** — primeras 1 líneas de error:

```text
{"timestamp":"2027-01-02T18:57:18.292Z","level":"warn","message":"Login fallido","requestId":"090b41ea-a148-412e-9734-2606ec799300","email":"ana@tekoapp.com.py","status":503}
```

**Señales bloqueantes** (5xx o errores no manejados) en: next. Con todos los tests en verde esto impide el veredicto APROBADO salvo que cada una quede explicada abajo y mapeada a un CP negativo esperado (o registrada como DEF).

### Explicación de señales

El 503 en `next` (login) es esperado: CP-WEB-CAP-033 simula la verificación del captcha caída y el fake-backend
responde 503 `CAPTCHA_UNAVAILABLE`.
