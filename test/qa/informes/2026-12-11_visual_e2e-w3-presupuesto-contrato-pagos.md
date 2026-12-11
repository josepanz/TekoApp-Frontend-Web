# Informe de ejecución — regresión visual (toHaveScreenshot) tras UI-WEB-001..011

| Campo          | Valor                                                                                                                                                                                  |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-10 21:20 – 2026-12-11 00:55                                                                                                                                                    |
| Repo           | TekoApp-Frontend-Web                                                                                                                                                                   |
| Rama           | test/e2e-w3-presupuesto-contrato-pagos                                                                                                                                                 |
| Commit         | db819f1                                                                                                                                                                                |
| Entorno        | Windows 11, Chromium (Playwright 1.61.1), Node v22.16.0; fake-backend `FAKE_SEED=visual` + build standalone (puertos 4100/3101)                                                        |
| Comando exacto | `VISUAL_REVIEW_DIR=C:/workspace/ui-review/web pnpm test:visual` (`playwright test -c playwright.visual.config.ts`)                                                                     |
| Ejecutor       | agente Sonnet 5.5 (Claude Code)                                                                                                                                                        |
| Baselines      | 140 PNG en `e2e/visual/__screenshots__/` (Windows/Chromium); las de UI-WEB-001..011 se actualizaron en los commits 89628e0, e1aee89, 90f6b5c, 774ca01 y 056eb01, cada una con su razón |

## 1. Resumen

| Corrida                                      | Pasaron | Fallaron | Total | Duración |
| -------------------------------------------- | ------- | -------- | ----- | -------- |
| 1 (WIP UI recuperado, build previo al badge) | 273     | 0        | 273   | 6.5 min  |
| 2 (con el fix del badge warning, db819f1)    | 273     | 0        | 273   | 6.4 min  |
| 3 (db819f1, sin cambios)                     | 273     | 0        | 273   | 6.3 min  |

273 pruebas entre capturas `toHaveScreenshot`, escaneos axe (serious/critical = 0) y setup. 0 diferencias en las tres (`maxDiffPixelRatio` 0.01); el fix de contraste del badge no movió ninguna baseline. Complementos del mismo día: `pnpm test:e2e` (fake-backend) 14/14; `pnpm test` 535/535.

## 2. Resultados por caso

CP-WEB-VIS-001..006 (ver `test/qa/casos`) sin cambios de alcance: login/register, home y solicitar, pro, admin (dashboard, users, professionals, categories, services, payments, promotions, documentos, contratos, audit, consentimientos, disputas, reembolsos), mis-pagos/contratos/servicios, estados vacío/error de `/admin/users`. Todos pasaron en las dos corridas.

## 3. Defectos

Ninguno de la corrida. DEF-WEB-019 (contraste del badge warning en el detalle de profesional) lo detectó el escaneo axe del e2e real, no el visual; ver el informe e2e-real del día.

## 4. Desvíos

- Baselines solo Windows/Chromium (decisión de José); no corre en CI.
- La corrida 1 fue con el build previo al fix del badge warning; el único cambio entre 1 y 2 fue ese color de texto y no afectó baselines. Las corridas 2 y 3 son sobre el commit final.
- Capturas de evidencia regeneradas en `C:\workspace\ui-review\web\` (`INDEX.md` y `REVIEW.md` actualizados con columna de estado).

## 5. Evidencia

- Baselines: `e2e/visual/__screenshots__/`.
- Set de revisión (fuera del repo): `C:\workspace\ui-review\web\`.

## 6. Veredicto

**APROBADO.** 273/273 y 0 diffs en 3 corridas consecutivas y 0 violaciones axe serious/critical.
