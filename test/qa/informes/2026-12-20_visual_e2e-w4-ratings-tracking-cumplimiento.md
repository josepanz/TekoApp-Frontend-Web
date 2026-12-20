# Informe de ejecución — regresión visual (toHaveScreenshot) tras los cambios de W4

| Campo          | Valor                                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-20 (tres corridas consecutivas)                                                                                         |
| Repo           | TekoApp-Frontend-Web                                                                                                            |
| Rama           | test/e2e-w4-ratings-tracking-cumplimiento                                                                                       |
| Commit         | adb0d0d                                                                                                                         |
| Entorno        | Windows 11, Chromium (Playwright 1.61.1), Node v22.16.0; fake-backend `FAKE_SEED=visual` + build standalone (puertos 4600/3101) |
| Comando exacto | `VISUAL_FAKE_BACKEND_PORT=4600 pnpm test:visual` (`playwright test -c playwright.visual.config.ts`)                             |
| Ejecutor       | Claude Code (agente)                                                                                                            |
| Baselines      | las de `e2e/visual/__screenshots__/` (Windows/Chromium), sin cambios: no se ejecutó `test:visual:update`                        |

## 1. Resumen

| Corrida                                                      | Pasaron | Fallaron | Total | Duración |
| ------------------------------------------------------------ | ------- | -------- | ----- | -------- |
| 1 (con el fix del `Alert` destructivo, antes de DEF-025/026) | 273     | 0        | 273   | 6.4 min  |
| 2 (adb0d0d)                                                  | 273     | 0        | 273   | 7.1 min  |
| 3 (adb0d0d)                                                  | 273     | 0        | 273   | 5.5 min  |
| 4 (adb0d0d)                                                  | 273     | 0        | 273   | 5.5 min  |

Las corridas 2, 3 y 4 son consecutivas sobre el commit final. 273 pruebas entre capturas `toHaveScreenshot`, escaneos axe (serious/critical = 0) y setup. 0 diferencias con `maxDiffPixelRatio` 0.01.

## 2. Resultados por caso

CP-WEB-VIS-001..006 (ver `test/qa/casos`) sin cambios de alcance. Los cambios de W4 que tocan UI (casilla de calificación anónima, tarjeta de seguimiento, aviso de bloqueo temporal del login, colores de `Alert` destructivo/warning/info y hover de las filas del resumen) no alteraron ninguna baseline: las pantallas del fake-backend no muestran esos estados (el diálogo de calificar, el seguimiento en vivo y el bloqueo requieren interacción o el backend real) y el hover no se captura.

## 3. Defectos

Ninguno de la corrida. Los defectos de contraste DEF-WEB-024/025/026 los detectó el escaneo axe del e2e real (el visual no recorre esos estados); ver el informe e2e-real del día.

## 4. Desvíos

- Baselines solo Windows/Chromium (decisión de José); no corre en CI.
- El puerto 4100 del fake-backend cae en un rango excluido por Hyper-V (`EACCES`); `playwright.visual.config.ts` ahora lee `VISUAL_FAKE_BACKEND_PORT` (default 4100) y se usó 4600 (commit ace25dc).
- Axe de las pantallas nuevas de W4 (calificar, seguimiento, baja de cuenta, consentimientos, resumen admin): lo cubre el escaneo del e2e real, con 0 violaciones serious/critical en las tres corridas finales.

## 5. Evidencia

- Baselines: `e2e/visual/__screenshots__/`.
- Salida de las corridas: `C:\workspace\vis_run2.log`, `vis_run3.log`, `vis_run4.log` (fuera del repo).

## 6. Veredicto

**APROBADO.** 273/273 y 0 diffs en tres corridas consecutivas sobre el commit final y 0 violaciones axe serious/critical.
