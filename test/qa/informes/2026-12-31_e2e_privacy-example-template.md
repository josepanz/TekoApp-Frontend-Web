# Informe de ejecución — e2e Playwright (fake-backend)

| Campo          | Valor                                                                   |
| -------------- | ----------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-31 15:06                                                        |
| Repo           | TekoApp-Frontend-Web                                                    |
| Rama           | feat/privacy-example-template                                           |
| Commit         | d2fecc7 (árbol con cambios sin commitear)                               |
| Entorno        | local: fake-backend + build de producción de Next, Chromium, Windows    |
| Comando exacto | `pnpm exec playwright test privacy.spec.ts --workers=1 --reporter=list` |
| Ejecutor       | ejecución local automatizada                                            |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Total |
| ------- | -------- | -------- | ----- |
| 2       | 0        | 0        | 2     |

## 2. Resultados

| Caso           | Archivo               | Estado |
| -------------- | --------------------- | ------ |
| CP-WEB-LEG-100 | `e2e/privacy.spec.ts` | PASÓ   |
| CP-WEB-LEG-101 | `e2e/privacy.spec.ts` | PASÓ   |

## 3. Defectos encontrados

Ninguno.

## 4. Desvíos y observaciones

Solo se corrió el spec de las páginas de privacidad; la suite e2e completa queda para el CI.

## 5. Evidencia

Salida del reporter `list` de Playwright (2 passed).

## 6. Veredicto

APROBADO.
