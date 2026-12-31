# Informe de ejecución — regresión visual

| Campo          | Valor                                                                          |
| -------------- | ------------------------------------------------------------------------------ |
| Fecha y hora   | 2026-12-30 21:55                                                               |
| Repo           | TekoApp-Frontend-Web                                                           |
| Rama           | chore/captcha-widget-1.13                                                      |
| Commit         | 6f17831 (`8c4e643` solo cambia el e2e y su doble)                              |
| Entorno        | local: fake-backend + build standalone de Next, Chromium, Node v22.16.0, win32 |
| Comando exacto | `pnpm test:visual`                                                             |
| Ejecutor       | ejecución local automatizada                                                   |

## 1. Resumen

| Pasaron | Fallaron | Total | Duración |
| ------- | -------- | ----- | -------- |
| 273     | 16       | 289   | 7.7 min  |

Las 8 capturas con captcha (`login-captcha`, `register-captcha`; CP-WEB-CAP-040) pasan sin diferencias.

## 3. Defectos encontrados

Ninguno atribuible a este cambio.

## 4. Desvíos y observaciones

- 15 fallos en pantallas de administración de escritorio (`admin-users` oscuro; `admin-professionals`, `admin-professional-detalle`, `admin-categories`, `admin-payment-detalle`, `admin-promotions`, `admin-professional-documents` y `admin-disputas` en claro y oscuro) se repiten igual en `origin/develop` (6e28eb8, widget 1.12.1): 15 fallos y 50 aprobados con `-g "desktop / (claro|oscuro) .*admin-"`. Son previos y quedan sin resolver.
- El fallo restante, `admin-reembolsos-manuales` (escritorio, claro), es intermitente: aislado pasó 3 de 3 (`--repeat-each=3`).
- No se actualizó ninguna baseline.

## 6. Veredicto

**APROBADO CON OBSERVACIONES**: sin diferencias atribuibles al cambio.
