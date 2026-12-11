# Cómo contribuir a TekoApp Frontend Web

> Repositorio propietario (ver [LICENSE](../LICENSE)). Las contribuciones son por invitación.

## Antes de empezar

- Visión y estado del ecosistema: [`openspec/ecosystem/`](../openspec/ecosystem/README.md).
- Convenciones del proyecto: [`CLAUDE.md`](../CLAUDE.md), [`AGENTS.md`](../AGENTS.md) y [`BRANDING.md`](../BRANDING.md).
- Seguridad: [SECURITY.md](SECURITY.md). Nunca versiones credenciales; el `.env` es local.

## Flujo

1. Rama desde `develop`: `feat/...`, `fix/...`, `docs/...`, `test/...`.
2. Commits en Conventional Commits, en español.
3. Antes del PR:
   ```bash
   pnpm lint && pnpm check:types && pnpm test && pnpm build
   ```
4. Si cambia la UI, corré la regresión visual local (`pnpm test:visual`). Si cambia un flujo, corré el e2e real contra el backend levantado con su stack local, **nunca** contra datos reales.
5. Cada ejecución de pruebas lleva su documento QA en `test/qa/` según [`qa-doc-standard.md`](../openspec/ecosystem/qa-doc-standard.md).
6. PR contra `develop` con la plantilla. Se mergea con squash: el título define la versión (`feat:` → minor, `fix:` → patch; `docs:`/`test:`/`chore:` no generan versión).

## Reglas técnicas

- Next.js con Server Components por defecto; `"use client"` solo donde hay interacción.
- Design system existente (tokens, DataTable, EmptyState, Tabs) y contraste AA.
- Textos por i18n (`messages/`), sin strings sueltos en componentes.
