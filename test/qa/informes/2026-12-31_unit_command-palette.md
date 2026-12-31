# Informe de ejecución — pruebas unitarias y de componente (alcance del cambio)

| Campo          | Valor                                                                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Fecha          | 2026-12-31                                                                                                                                    |
| Repo           | TekoApp-Frontend-Web                                                                                                                          |
| Rama           | feat/command-palette                                                                                                                          |
| Entorno        | local, Windows 11, Node 22                                                                                                                    |
| Comando exacto | `pnpm exec vitest run src/features/global-search src/components/layout src/features/users src/features/professionals src/i18n --maxWorkers=2` |
| Ejecutor       | ejecución local automatizada                                                                                                                  |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Total | Duración |
| ------- | -------- | -------- | ----- | -------- |
| 94      | 0        | 0        | 94    | 62 s     |

## 2. Resultados

22 archivos. De la paleta: `match.test.ts` 4, `recent.test.ts` 3, `global-search.test.tsx` 15 (CP-WEB-PAL-001 a 006).

## 3. Observaciones

Se corrió solo el alcance del cambio; la suite completa queda a cargo del CI. `tsc --noEmit` y ESLint de los archivos tocados sin errores.

Durante el desarrollo falló la devolución del foco al cerrar con Esc (`autoFocus` en el campo); corregido.
