# Informe de ejecución — regresión visual (captcha)

| Campo          | Valor                                                                          |
| -------------- | ------------------------------------------------------------------------------ |
| Fecha y hora   | 2026-12-31 02:43                                                               |
| Repo           | TekoApp-Frontend-Web                                                           |
| Rama           | chore/captcha-widget-1.14                                                      |
| Commit         | d5f7b19 (la corrida se hizo con esos cambios antes de commitear)               |
| Entorno        | local: fake-backend + build standalone de Next, Chromium, Node v22.16.0, win32 |
| Comando exacto | `pnpm exec playwright test -c playwright.visual.config.ts -g "captcha"`        |
| Ejecutor       | ejecución local automatizada                                                   |

## 1. Resumen

| Pasaron | Fallaron | Total | Duración |
| ------- | -------- | ----- | -------- |
| 13      | 0        | 13    | 55 s     |

Incluye el paso de inicio de sesión (`setup`).

## 2. Resultados

| CP-            | Capturas                                                                    | Estado                                  |
| -------------- | --------------------------------------------------------------------------- | --------------------------------------- |
| CP-WEB-CAP-040 | `login-captcha`, `register-captcha` (móvil y escritorio, claro y oscuro: 8) | PASÓ, sin diferencias con las baselines |
| CP-WEB-CAP-059 | `login-captcha-host` (móvil y escritorio, claro y oscuro: 4)                | PASÓ contra las baselines nuevas        |

## 3. Defectos encontrados

Ninguno.

## 4. Desvíos y observaciones

- Las 4 baselines de `login-captcha-host` son nuevas (primera corrida con `--update-snapshots=missing`); se revisaron móvil oscuro y escritorio claro.
- El proveedor dibujado es un doble. En móvil de 390 px el formulario deja 294 px y Turnstile `flexible` tiene un ancho mínimo de 300 px: falta comprobarlo con el proveedor real.
- Solo se corrieron las capturas con captcha, no la suite visual completa.

## 6. Veredicto

**APROBADO CON OBSERVACIONES**: falta ver el proveedor real en develop.
