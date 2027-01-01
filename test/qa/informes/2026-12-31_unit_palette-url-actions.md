# Informe de ejecución — pruebas unitarias

| Campo          | Valor                                 |
| -------------- | ------------------------------------- |
| Fecha          | 2026-12-31                            |
| Repo           | TekoApp-Frontend-Web                  |
| Rama           | feat/palette-url-actions              |
| Entorno        | local, Windows 11, Node 22            |
| Comando exacto | `pnpm exec vitest run --maxWorkers=2` |
| Ejecutor       | ejecución local automatizada          |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Total | Duración |
| ------- | -------- | -------- | ----- | -------- |
| 996     | 0        | 0        | 996   | 223 s    |

## 2. Resultados

Suite completa (178 archivos). Cubre CP-WEB-PAL-011 a 013 y las acciones nuevas en `global-search.test.tsx`. `tsc --noEmit` y ESLint sobre los archivos del cambio, sin errores.

## 3. Observaciones

El permiso de las pantallas lo aplica `AdminSectionGate` (sin cambios); la paleta usa la misma sección.
