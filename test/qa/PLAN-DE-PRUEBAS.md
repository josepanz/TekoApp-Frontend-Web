# Plan de pruebas — TekoApp-Frontend-Web

Contexto: `openspec/ecosystem/e2e-master-plan.md` (§3 módulos/prioridades, §6 auditoría UI/UX). Prioridades P0–P3 como allí.

## 1. Alcance

Portal web Next 16 (App Router, next-intl, TanStack Query/Table, Base UI). Incluye: componentes compartidos (`src/components`), features (`src/features/*`), núcleo (`src/core`: api-client, auth, config) y flujos de usuario cliente/profesional/staff. Fuera de alcance: lógica del backend (se prueba en su repo), rendimiento/carga, seguridad ofensiva.

Cambios de esta rama (`feat/admin-ui-datatable-emptystate`): `EmptyState`, `DataTable` extendido, migración de tablas admin, formulario de promociones dividido, combobox con búsqueda en consent-audit, mapa de ubicaciones con contrato nuevo.

## 2. Niveles de prueba

### 2.1 Unitaria y de componente

- Herramientas: Vitest 4, jsdom, Testing Library, user-event, MSW (`src/test/msw`).
- ~95 archivos `*.test.ts(x)` junto al código; timeout 10 s por test (`vitest.config.ts`).
- Se mockea la red con MSW y librerías pesadas (Google Maps) con stubs.
- Ejecución: `pnpm qa:unit` (cobertura v8 sobre `src/**`, excluyendo `src/app`, stories, `design-system` y tipos generados).
- Casos documentados: `casos/CP-UI.md`, `CP-ADMIN.md`, `CP-LOC.md`.

### 2.2 Integración de componente con red simulada

Mismos archivos que 2.1 cuando el test monta tabla/formulario completo con providers (`@/test/render`) y handlers MSW (estados cargando/vacío/error, filtros enviados al backend).

### 2.3 Accesibilidad (Storybook a11y)

`@storybook/addon-a11y` 10.5.5 sobre las stories (`pnpm storybook`). Manual/asistida; no genera informe automático todavía. Complementa los asserts ARIA de los tests (`aria-busy`, `aria-sort`, `role=alert|status`).

### 2.4 e2e Playwright contra fake-backend

- `e2e/*.spec.ts`: 14 casos en 7 specs (`casos/CP-E2E.md`). Chromium, 1 worker, locale `es-PY`.
- Backend simulado: `e2e/fake-backend/server.mjs` (estado en memoria, una sola cuenta staff). Next se sirve como build de producción.
- Ejecución: `pnpm qa:e2e`.
- Limitación: no valida el contrato real con el backend ni roles distintos.

### 2.5 e2e real contra backend (oleada W1: M1 Auth y M2 Catálogos)

Playwright (`playwright.real.config.ts`, specs en `e2e/real/`) contra el backend real de e2e del repo TekoApp-Backend (`pnpm e2e:up && pnpm e2e:seed && pnpm e2e:serve`, puerto 3100) con usuarios fixture por rol (admin, cliente_a, pro_aprobado, compliance). `scripts/e2e-real/serve.mjs` levanta el build standalone de Next y lee el secret y la clave pública RSA de ESA corrida (nunca commiteados). Cada página visitada se escanea con axe (`CP-A11Y.md`); las violaciones serious/critical se documentan como `DEF-WEB` y no fallan el run. Casos en `CP-AUTH.md` (101..111), `CP-CAT.md` y `CP-A11Y.md`; informe tipo `e2e-real` (`pnpm qa:e2e-real`). Cobertura actual: M1 y M2; M3..M11 en oleadas siguientes. El fake-backend (2.4) sigue siendo el e2e del CI.

### 2.6 e2e real: oleada W2 (M3 Onboarding profesional y M4 Marketplace)

Specs `onboarding-profesional`, `marketplace`, `imagenes-presigned` y `backend-contrato-w2` en `e2e/real/`, contra el backend de la rama `test/e2e-w2-onboarding-marketplace`. Cubren flujos que cruzan roles con **varios `browser.newContext()` en el mismo test** (usuario nuevo → admin → cliente; cliente ↔ profesional con dos pestañas para el 409), el IDOR por UI, las vistas con URL presignada (placeholder ante 403/404) y el contrato de servicios, ofertas, profesionales y uploads por el BFF. Los defectos de backend se registran como `DEF-BE-0NN` con `test.fail()` (no se toca el backend) y los de Web se corrigen en la rama, uno por commit, con su prueba unitaria. Casos: `casos/CP-ONB.md`, `casos/CP-MKT.md` y `casos/CP-A11Y.md`.

### 2.7 e2e real: oleada W3 (M5 Presupuesto + Contrato y M6 Pagos + Promos)

Specs `presupuesto-contrato` y `pagos-promos` en `e2e/real/`, contra el backend de la rama `test/e2e-w3-presupuesto-contrato-pagos`, con helpers en `e2e/real/support/w3.ts`. Varios contextos por rol en el mismo test (cliente, profesional, tercero, admin). **La Web no tiene pantallas** de presupuesto, contrato (cliente/profesional), "pagar", métodos de pago, disputas ni cupón del lado cliente: esos flujos se cubren por el BFF `/api/backend/*` y se registran como huecos de producto (no se inventaron pantallas). Sí hay UI y se prueba: `/solicitar`, `/mis-pagos` (+detalle, propina), `/admin/payments` (+detalle, reembolso), `/admin/promotions` (CRUD) y `/admin/contracts`.

**Límite de la pasarela:** el backend no tiene pasarela (nada escribe `PaymentStatus.COMPLETED`). Los flujos que necesitan un pago completado (propina, reembolso, disputa) simulan la confirmación **solo en el stack e2e local** con `markPaymentCompleted` (`UPDATE payments ... COMPLETED` por `docker exec psql`; aborta si la conexión de `.env.e2e` no es local). Se documenta como "confirmación simulada: no hay pasarela" en cada caso. Casos: `casos/CP-BUD.md`, `casos/CP-CTR.md`, `casos/CP-PAY.md` y `casos/CP-A11Y.md`.

### 2.8 e2e real: oleada W3b (pantallas faltantes: presupuesto, contrato, checkout, métodos, cupón, disputas, propina y recibo)

Ocho pantallas nuevas con su e2e real multi-rol (`e2e/real/w3b-*.spec.ts`, helpers en `e2e/real/support/w3b.ts`), unitarias junto al código y regresión visual. Cierran los huecos de producto de W3 (hasta entonces cubiertos por BFF). La pasarela es el provider **fake** del backend (`PAYMENT_GATEWAY_PROVIDER=fake`): el pago se confirma por el iframe embebido y el polling de `/payments/:id/status`, ya sin `markPaymentCompleted`. Como el `.env.e2e` del backend autoriza el origen `http://localhost:3001` para el iframe y el `postMessage`, el e2e real sirve la Web ahí. Los defectos del backend hallados se registran como DEF-BE desde 053 con `test.fail()` y repro (ver `casos/CP-PAY.md`, `CP-BUD.md`, `CP-CTR.md`); los de Web, como DEF-WEB desde 018.

## 3. Entornos

| Entorno           | Composición                                          | Uso              |
| ----------------- | ---------------------------------------------------- | ---------------- |
| Local unit        | Node >= 22, jsdom                                    | `qa:unit`        |
| Local e2e fake    | Node >= 22, Chromium, fake-backend :4000, Next :3001 | `qa:e2e`         |
| CI                | GitLab/GitHub CI (lint → typecheck → unit → e2e)     | regresión por PR |
| Real (W1, W2, W3) | compose backend + Postgres + Mongo + Redis + MinIO   | `qa:e2e-real`    |

## 4. Criterios

**Entrada:** rama compila (`pnpm check:types`), `pnpm lint` limpio, dependencias instaladas, Chromium instalado para e2e.

**Salida / veredicto del informe:**

- APROBADO: 0 fallidos, 0 omitidos sin justificar, typecheck y lint en verde.
- APROBADO CON OBSERVACIONES: 0 fallidos en casos P0/P1, con defectos P2/P3 abiertos, flakies o brechas de cobertura documentadas.
- RECHAZADO: algún caso P0/P1 falla o la suite no puede ejecutarse.

## 5. Riesgos

| Riesgo                                                             | Mitigación                                                   |
| ------------------------------------------------------------------ | ------------------------------------------------------------ |
| Fake-backend con estado en memoria: los specs se acoplan por orden | Datos fijos por flujo; no asumir tablas vacías; 1 worker     |
| Hidratación en dev provoca submits nativos                         | e2e contra build de producción                               |
| Mocks de Google Maps ocultan integración real                      | Prueba manual CP-WEB-LOC-004 y e2e real (W1)                 |
| Timeouts intermitentes por contención de CPU                       | `testTimeout` 10 s; reportar flakies en el informe           |
| Brechas sin test (p. ej. aviso de ubicación aproximada)            | Registradas en los CP- como "pendiente"                      |
| Un solo usuario en el fake-backend impide probar permisos por rol  | Cubierto por unit con permisos mockeados; roles reales en W1 |

## W4 — Calificaciones, seguimiento y cumplimiento (M7 + M8 + M9)

Specs `e2e/real/w4-1-ratings`, `w4-2-propinas-disputas-idor`, `w4-3-tracking` y `w4-4-cumplimiento` (helpers en `e2e/real/support/w4.ts`: sockets socket.io contra `/locations`, cliente anónimo del BFF), contra el backend de la rama `test/e2e-w4-ratings-tracking-cumplimiento`. Contratos que la Web respeta: `/analytics/*` y roles/asignaciones exigen permiso (el 403 de analytics va al error boundary de sin acceso), solo tokens de acceso autentican (también el WebSocket), calificación duplicada 409, anónima sin autor, `locationUpdated` aproximada global y `exactLocationUpdated` solo en la sala autorizada, baja de cuenta con sesión válida durante la gracia. Se agregó la tarjeta de seguimiento (cliente y staff) y la opción anónima al calificar, y headers de seguridad con la CSP en Report-Only. Casos: `casos/CP-RAT.md`, `CP-TRK.md`, `CP-CMP.md`, `CP-SEC.md` y `CP-PAY.md` (251..254). Defectos de Web: DEF-WEB-022 (corregido; DEF-WEB-021 fue retirado por falso positivo); defecto de backend DEF-BE-W4-01 (PII en reseñas); observaciones de backend OBS-BE-W4-01..04 para el orquestador/José en los informes.
