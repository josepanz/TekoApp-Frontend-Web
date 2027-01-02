# Informe de ejecución QA — unit — dependabot-deps

| Campo        | Valor                                                            |
| ------------ | ---------------------------------------------------------------- |
| Fecha y hora | 2027-01-01 16:29                                                 |
| Repo         | TekoApp-Frontend-Web                                             |
| Rama         | `fix/dependabot-deps`                                            |
| Commit       | `990e077` (base de la ejecución)                                 |
| Entorno      | local (Windows), Node 22.16.0, pnpm 10.18.0                      |
| Comando      | `pnpm check:types`, `eslint .`, `pnpm vitest run --maxWorkers=2` |
| Ejecutor     | ejecución local automatizada                                     |

## 1. Resumen

| Archivos | Tests | Pasaron | Fallaron |
| -------: | ----: | ------: | -------: |
|      178 |   996 |     996 |        0 |

Tipos y lint: OK.

## 3. Defectos

Ninguno.

## 4. Desvíos

`build` y e2e no se corrieron en local; quedan a cargo del CI.

## 6. Veredicto

Apto para `develop`.
