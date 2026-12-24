# Informe de ejecución — regresión visual y compuertas locales de la fase S1 tras el rebase

| Campo          | Valor                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-23                                                                                                    |
| Repo           | TekoApp-Frontend-Web                                                                                          |
| Rama           | ci/s1-seguridad                                                                                               |
| Commit         | b8f7d6f (visuales y storybook); a659870 (audit, frozen-lockfile, commitlint)                                  |
| Base           | origin/develop 6c5bd45                                                                                        |
| Entorno        | Windows 11, Chromium (Playwright), Node v22.16.0, pnpm 10.18.0; fake-backend (puerto 4600) + build standalone |
| Comando exacto | `VISUAL_FAKE_BACKEND_PORT=4600 pnpm test:visual`                                                              |
| Ejecutor       | agente (Claude Sonnet 5.6)                                                                                    |
| Baselines      | sin cambios: no se ejecutó `test:visual:update`                                                               |

## 1. Resumen

| Pasaron | Fallaron | Omitidos | Duración |
| ------- | -------- | -------- | -------- |
| 273     | 0        | 0        | 8.3 min  |

## 2. Resultados

Conteo tomado de la salida del reporter `list` (la config visual no emite JSON).

| Spec                          | Grupo                                                   | Casos |
| ----------------------------- | ------------------------------------------------------- | ----- |
| `e2e/visual/auth.setup.ts`    | setup                                                   | 1     |
| `e2e/visual/visual.visual.ts` | móvil y escritorio, claro y oscuro (35 por combinación) | 140   |
| `e2e/visual/a11y.visual.ts`   | móvil y escritorio, claro y oscuro (33 por combinación) | 132   |

### Otras verificaciones

| Verificación                                          | Resultado                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                      | OK                                                                        |
| `pnpm lint` / `pnpm check:types` / `prettier --check` | exit 0                                                                    |
| `pnpm qa:unit`                                        | 568/568 (ver informe `unit` de la misma fecha)                            |
| `pnpm build-storybook`                                | OK (Storybook 11.0.7)                                                     |
| `pnpm audit --audit-level high`                       | 0 high/critical; quedan 3 low y 32 moderate, fuera del umbral             |
| `pnpm test:e2e:real` / `qa:e2e-real`                  | **No ejecutado: pendiente** (problema de red loopback del host)           |
| Trivy, Semgrep, gitleaks, hadolint, kube-linter       | No ejecutados en local en esta corrida (requieren Docker); quedan para CI |

## 3. Defectos, desvíos y evidencia

- DEF-WEB-S1-007 (advisories nuevos en dependencias de desarrollo): corregido, ver informe `unit`.
- Storybook 11 generó `.storybook/storybook.lock`, que pide commitearse (b8f7d6f).
- Se quitó `cache: pnpm` del job de dependencias de `security.yml`, que no instala (b62d9b1).

## 4. Logs de servicios

Los visuales corren contra el fake-backend y el build de Next. En las líneas de proxy de la salida:
932 respuestas 200, 32 201, 1100 404 (rutas que el fake-backend no implementa, p. ej.
notificaciones), 0 5xx y 0 líneas de nivel `error`/`fatal`.

## 5. Veredicto

**APROBADO CON OBSERVACIONES.** 273/273 sin diferencias visuales. Pendiente el e2e real.
