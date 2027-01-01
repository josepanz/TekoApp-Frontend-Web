# Informe de ejecución — regresión visual

| Campo          | Valor                                                                          |
| -------------- | ------------------------------------------------------------------------------ |
| Fecha y hora   | 2026-12-30 23:07                                                               |
| Repo           | TekoApp-Frontend-Web                                                           |
| Rama           | feat/auth-mfa-totp                                                             |
| Commit         | 9d7b710                                                                        |
| Entorno        | local: fake-backend + build standalone de Next, Chromium, Node v22.16.0, win32 |
| Comando exacto | `pnpm test:visual`                                                             |
| Ejecutor       | ejecución local automatizada                                                   |

## 1. Resumen

| Pasaron | Fallaron | Total | Duración |
| ------- | -------- | ----- | -------- |
| 314     | 15       | 329   | 6.5 min  |

Las 20 capturas nuevas (`login-mfa` y `perfil-seguridad*`, claro/oscuro, móvil/escritorio; CP-WEB-MFA-040) se generaron en esta rama, se revisaron a ojo y pasan sin diferencias, igual que sus 20 escaneos de accesibilidad.

## 3. Defectos encontrados

- Corregido antes de esta corrida: el aviso de los códigos de recuperación con `Alert variant="warning"` no llegaba a contraste AA en tema oscuro (axe `color-contrast`); se usa el estilo neutro.
- Sin resolver y ajeno a este cambio: esa variante `warning` de `Alert` sigue igual y la usan otras pantallas.

## 4. Desvíos y observaciones

- Los 15 fallos son pantallas de administración de escritorio (`admin-users` oscuro; `admin-professionals`, `admin-professional-detalle`, `admin-categories`, `admin-payment-detalle`, `admin-promotions`, `admin-professional-documents` y `admin-disputas` en claro y oscuro). Son los mismos que el informe `2026-12-30_visual_captcha-widget-1.13.md` registra como previos en `develop`.
- No se actualizó ninguna baseline existente.

## 6. Veredicto

**APROBADO CON OBSERVACIONES**: sin diferencias atribuibles al cambio.
