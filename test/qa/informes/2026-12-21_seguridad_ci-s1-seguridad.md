# Informe de ejecución — Fase S1: herramientas de seguridad en CI

| Campo          | Valor                                                                       |
| -------------- | --------------------------------------------------------------------------- |
| Fecha y hora   | 2026-12-21 (corridas locales del 2026-12-20/21)                             |
| Repo           | TekoApp-Frontend-Web                                                        |
| Rama           | ci/s1-seguridad                                                             |
| Base           | origin/develop 42f9f29                                                      |
| Entorno        | local, Docker 29.6.2 (imágenes fijadas), Node v22.16.0, pnpm 10.18.0, win32 |
| Comando exacto | ver sección 2 (cada herramienta con la misma versión que usa el workflow)   |
| Ejecutor       | Claude Sonnet 5.5 (agente)                                                  |

## 1. Resumen

Se agregó el workflow `security.yml` (CodeQL, Semgrep, gitleaks, pnpm audit, Trivy fs, hadolint,
kube-linter), Trivy image + SBOM CycloneDX en `pipeline.yml`, y `dependabot.yml`. Las
herramientas se corrieron en local contra el repo y se corrigieron los hallazgos reales.

| Verificación                                          | Resultado                                              |
| ----------------------------------------------------- | ------------------------------------------------------ |
| Unit (vitest, `--maxWorkers=3`)                       | 553 pasaron, 0 fallaron (133 archivos)                 |
| ESLint / tsc / Prettier                               | 0 errores                                              |
| `next build` (en Docker)                              | OK, Next 16.5.3                                        |
| `pnpm build-storybook` (Storybook 11)                 | OK                                                     |
| `pnpm test:visual` (`VISUAL_FAKE_BACKEND_PORT=47100`) | 273 pasaron, 0 fallaron (10 min)                       |
| pnpm audit --audit-level high                         | 0 high/critical (antes: 11 critical, 65 high)          |
| Trivy image HIGH/CRITICAL                             | 0 (antes: 65 en npm/corepack de la base)               |
| Trivy fs (vuln, secret, misconfig)                    | 0                                                      |
| Semgrep ERROR                                         | 0 (2 hallazgos corregidos)                             |
| gitleaks (318 commits)                                | 0 con `.gitleaks.toml` (18 falsos positivos revisados) |
| hadolint                                              | 0                                                      |
| kube-linter (`ci/*`)                                  | 0                                                      |

## 2. Resultados por herramienta

| Herramienta        | Comando                                                                                                                            | Resultado                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Semgrep 1.190.0    | `semgrep scan --config p/owasp-top-ten --config p/typescript --config p/react --config p/nextjs --config p/secrets --config p/xss` | 2 hallazgos, corregidos (ver 3)                     |
| gitleaks 8.30.1    | `gitleaks git <repo> --redact`                                                                                                     | 18 → 0 (allowlist por ruta, ver 3)                  |
| Trivy 0.69.0       | `trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1` y `trivy fs --scanners vuln,secret,misconfig`                | image: 0; fs: 0 tras agregar securityContext de pod |
| hadolint 2.17.0    | `hadolint --config .hadolint.yaml Dockerfile`                                                                                      | 0                                                   |
| kube-linter 0.8.3  | `kube-linter lint ci --config .kube-linter.yaml`                                                                                   | 0 (antes: no-read-only-root-fs, run-as-non-root)    |
| pnpm audit         | `pnpm audit --audit-level high`                                                                                                    | exit 0                                              |
| CodeQL, Dependabot | solo corren en GitHub                                                                                                              | pendiente de la primera corrida en CI               |

Smoke de la imagen endurecida: `docker run --read-only --tmpfs /tmp --tmpfs /app/.next/cache -u 1000
--cap-drop ALL --security-opt no-new-privileges` → `GET /api/health` 200 `{"status":"ok"}`.

## 3. Hallazgos y correcciones

| ID             | Severidad | Detectado por       | Descripción                                                                                                                | Estado                                                                                                                        |
| -------------- | --------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| DEF-WEB-S1-001 | Alta      | pnpm audit          | Dependencias con advisories high/critical (next, storybook, vite, postcss, sharp, undici, etc.)                            | Corregido: next 16.5.3, storybook 11.0.7, zod 4.6.7, vite 8.4.4 y `pnpm update` transitivo; `overrides` para js-yaml, zod, ws |
| DEF-WEB-S1-002 | Alta      | Trivy image         | npm y corepack de la imagen base (cross-spawn, tar, brace-expansion…) en la imagen final                                   | Corregido: runner sobre `node:22-alpine` limpio, sin npm/corepack/yarn, `apk upgrade`                                         |
| DEF-WEB-S1-003 | Media     | kube-linter / Trivy | Contenedor sin `securityContext` (root posible, raíz escribible)                                                           | Corregido en `ci/{develop,qa,master}/1_deployment.yml`                                                                        |
| DEF-WEB-S1-004 | Media     | Semgrep             | `run-shell-injection`: `${{ github.ref_name }}` interpolado en `run:` del job deploy                                       | Corregido: pasa por `env:`                                                                                                    |
| DEF-WEB-S1-005 | Baja      | Semgrep             | `postMessage(..., '*')` en un e2e que forja un mensaje                                                                     | Corregido: `window.location.origin`                                                                                           |
| DEF-WEB-S1-006 | Media     | build Docker        | El Dockerfile no copiaba `pnpm-workspace.yaml`: `--frozen-lockfile` fallaba con `overrides` (y `allowBuilds` no aplicaban) | Corregido                                                                                                                     |
| FP-WEB-S1-001  | Info      | gitleaks            | `rsa-encrypt.test.ts`: par RSA generado solo para el test                                                                  | Allowlist por ruta en `.gitleaks.toml`                                                                                        |
| FP-WEB-S1-002  | Info      | gitleaks            | `graphify-out/cache/*`: mapa ruta→tamaño; nombres como `api.ts` disparan `generic-api-key`                                 | Allowlist por ruta en `.gitleaks.toml`                                                                                        |

## 4. Desvíos y observaciones

- Semgrep local con el repo completo montado en Docker se quedó sin memoria en el entorno
  de desarrollo; se corrió sobre una copia de los archivos versionados con `--jobs 1`.
- Upgrade mayor de Storybook (10 → 11) y Next 16.2 → 16.5: `build-storybook` y los 273 visuales en verde.
- `vitest` con todos los workers falló por timeouts de arranque del pool (máquina cargada, no por
  los tests); con `--maxWorkers=3` pasa completo.
- El puerto 4100 del fake backend visual está reservado por Windows (EACCES): se usó
  `VISUAL_FAKE_BACKEND_PORT=47100`.
- `pnpm audit` mantiene hallazgos moderate/low (35); fuera del umbral del gate.

## 5. Evidencia

- Workflows: `.github/workflows/security.yml`, `.github/workflows/pipeline.yml`.
- Configuración: `.gitleaks.toml`, `.hadolint.yaml`, `.kube-linter.yaml`, `.github/dependabot.yml`,
  `scripts/ci/semgrep-gate.mjs`.

## 6. Veredicto

**APROBADO CON OBSERVACIONES.** Todas las compuertas locales en verde. Pendiente: primera corrida real
de CodeQL y Dependabot en GitHub (no ejecutables en local).
