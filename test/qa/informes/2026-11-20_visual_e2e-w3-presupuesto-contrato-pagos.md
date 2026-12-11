# Informe de ejecución — regresión visual (toHaveScreenshot)

| Campo          | Valor                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-11-20 22:00–22:45                                                                               |
| Repo           | TekoApp-Frontend-Web                                                                                 |
| Rama           | test/e2e-w3-presupuesto-contrato-pagos                                                               |
| Entorno        | Windows 11, Chromium (Playwright), Node v22.16.0; fake-backend `FAKE_SEED=visual` + build standalone |
| Comando exacto | `pnpm test:visual` (×3 seguidas, sin cambios) — `playwright test -c playwright.visual.config.ts`     |
| Ejecutor       | agente Sonnet 5.5 (Claude Code)                                                                      |
| Baselines      | 92 PNG en `e2e/visual/__screenshots__/`, generadas con `pnpm test:visual:update` en Windows/Chromium |

## 1. Resumen

| Corrida | Pasaron | Fallaron | Flaky | Total (92 capturas + 1 setup) | Duración |
| ------- | ------- | -------- | ----- | ----------------------------- | -------- |
| 1       | 93      | 0        | 0     | 93                            | 3.5 min  |
| 2       | 93      | 0        | 0     | 93                            | 3.1 min  |
| 3       | 93      | 0        | 0     | 93                            | 3.5 min  |

Estabilidad (CP-WEB-VIS-006): 3/3 corridas con **0 diferencias** (`maxDiffPixelRatio` 0.01, `animations: 'disabled'`, espera de `document.fonts.ready`).

Verificaciones del DoD en la misma rama: `pnpm check:types` 0 errores; `pnpm test` 439/439 (112 archivos); `pnpm test:e2e` (fake-backend) 14/14; `eslint src e2e scripts *.ts` 0 errores (`pnpm lint` sobre todo el árbol reporta ruido de `.next/` generado por el build, preexistente).

## 2. Resultados por caso

| Caso           | Cobertura                                                                                                                                                             | Capturas | Resultado |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------- |
| CP-WEB-VIS-001 | login, register (sin sesión)                                                                                                                                          | 8        | pasó 3/3  |
| CP-WEB-VIS-002 | home cliente, solicitar, mis-servicios, mis-pagos                                                                                                                     | 16       | pasó 3/3  |
| CP-WEB-VIS-003 | pro (`/pro`), pro/solicitudes                                                                                                                                         | 8        | pasó 3/3  |
| CP-WEB-VIS-004 | admin: dashboard, users, professionals (+detalle), categories, services, payments (+detalle), promotions, professional-documents, contracts, audit-log, consent-audit | 52       | pasó 3/3  |
| CP-WEB-VIS-005 | estados vacío y error de `/admin/users`                                                                                                                               | 8        | pasó 3/3  |
| CP-WEB-VIS-006 | estabilidad de 3 corridas                                                                                                                                             | 92 × 3   | pasó      |

## 3. Defectos

Ninguno de la corrida. Observación para la revisión UI (no es un fallo de prueba): en todas las pantallas admin el ítem "Resumen" del sidebar aparece resaltado además del ítem de la sección activa (ver cualquier captura `admin-*__desktop__claro.png`).

## 4. Desvíos

- Las baselines son de Windows/Chromium; no se corre en el CI (decisión de José). Si se quisiera en Linux, regenerarlas allí.
- `fake-backend` se extendió con seed determinista bajo `FAKE_SEED=visual` (servicios, promociones, contratos, audit-log, consentimientos, profesionales, usuarios, categorías) y rutas GET nuevas; sin esa variable el comportamiento del e2e normal no cambia (14/14).
- Estados vacío/error: se fuerzan con `page.route` sobre `/api/backend/users` solo en `/admin/users`.
- `/pro` redirige a `/pro/solicitudes`: ambas baselines son casi idénticas.

## 5. Evidencia

- Baselines: `e2e/visual/__screenshots__/` (92 PNG, 7.8 MB).
- Set de revisión del orquestador (fuera del repo): `C:\workspace\ui-review\web\` + `INDEX.md`.
- Capturas del e2e real: helper `captureScreen` (no ejecutado en esta tarea; solo compila con `tsc`).

## 6. Veredicto

Aprobado: 92/92 baselines estables en 3 corridas consecutivas.
