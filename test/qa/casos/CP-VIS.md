# CP-VIS — Regresión visual (Playwright `toHaveScreenshot`)

Módulo: validación visual (openspec/ecosystem/qa-doc-standard.md §3.8). Alcance: 33 pantallas + 2 estados de tabla, × 2 viewports (móvil 390×844, escritorio 1440×900) × 2 temas (claro, oscuro) = **140 baselines** (92 de W3 + 48 de la ola W3b) en `e2e/visual/__screenshots__/`, nombradas `<pantalla>__<viewport>__<tema>.png`. Todo contra el **fake-backend** con `FAKE_SEED=visual` (datos y fechas fijos); nada toca el backend real. Las baselines son de **Windows/Chromium** (ver `README.md`).

Parámetros comunes: `fullPage`, `animations: 'disabled'`, `caret: 'hide'`, `maxDiffPixelRatio: 0.01`, máscara sobre `time` y `[data-visual-mask]`, espera de `document.fonts.ready` + `document.fonts.status === 'loaded'` antes de capturar, locale `es-PY`, zona horaria `America/Asuncion`.

Automatizado en: `e2e/visual/visual.visual.ts` (catálogo en `e2e/visual/screens.ts`, sesión en `e2e/visual/auth.setup.ts`). Comando: `pnpm test:visual` (actualizar: `pnpm test:visual:update`).

### CP-WEB-VIS-001 — Pantallas de autenticación sin cambios visuales

| Campo              | Contenido                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-VIS-001                                                                                              |
| Título             | `/login` y `/register` coinciden con la baseline (sin sesión)                                               |
| Tipo / Nivel       | e2e visual / sistema                                                                                        |
| Prioridad          | P2                                                                                                          |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.1                                                                |
| Precondiciones     | `pnpm test:visual` (fake-backend + build standalone); contexto sin cookies.                                 |
| Pasos              | 1. Fijar tema (`localStorage.theme`) y viewport.<br>2. Ir a la ruta.<br>3. Esperar fuentes.<br>4. Capturar. |
| Datos de prueba    | login, register × {móvil, desktop} × {claro, oscuro} = 8 capturas.                                          |
| Resultado esperado | Diferencia ≤ 1 % de píxeles contra la baseline.                                                             |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `login`, `register`                                                         |

### CP-WEB-VIS-002 — Pantallas del modo cliente sin cambios visuales

| Campo              | Contenido                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-VIS-002                                                                            |
| Título             | Home, `/solicitar`, `/mis-servicios` y `/mis-pagos` coinciden con la baseline             |
| Tipo / Nivel       | e2e visual / sistema                                                                      |
| Prioridad          | P2                                                                                        |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.1                                              |
| Precondiciones     | Sesión admin (`storageState`); seed con 3 servicios y 3 pagos fijos.                      |
| Pasos              | Igual que CP-WEB-VIS-001, con sesión.                                                     |
| Datos de prueba    | 4 pantallas × 2 viewports × 2 temas = 16 capturas.                                        |
| Resultado esperado | Diferencia ≤ 1 % de píxeles contra la baseline.                                           |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `home-cliente`, `solicitar`, `mis-servicios`, `mis-pagos` |

### CP-WEB-VIS-003 — Pantallas del modo profesional sin cambios visuales

| Campo              | Contenido                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-VIS-003                                                                           |
| Título             | `/pro` y `/pro/solicitudes` coinciden con la baseline                                    |
| Tipo / Nivel       | e2e visual / sistema                                                                     |
| Prioridad          | P2                                                                                       |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.1                                             |
| Precondiciones     | Seed con profesional aprobado "propio" (`/professionals/me`) y un servicio PENDING.      |
| Pasos              | Igual que CP-WEB-VIS-001, con sesión.                                                    |
| Datos de prueba    | 2 pantallas × 2 viewports × 2 temas = 8 capturas (`/pro` redirige a `/pro/solicitudes`). |
| Resultado esperado | Diferencia ≤ 1 % de píxeles contra la baseline.                                          |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `pro-home`, `pro-solicitudes`                            |

### CP-WEB-VIS-004 — Panel admin y tablas principales sin cambios visuales

| Campo              | Contenido                                                                                                                                                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-VIS-004                                                                                                                                                                                                                                       |
| Título             | `/admin` y las tablas admin coinciden con la baseline                                                                                                                                                                                                |
| Tipo / Nivel       | e2e visual / sistema                                                                                                                                                                                                                                 |
| Prioridad          | P2                                                                                                                                                                                                                                                   |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.1                                                                                                                                                                                                         |
| Precondiciones     | Sesión admin; seed determinista (usuarios, profesionales, categorías, servicios, pagos, promociones, documentos, contratos, audit-log, consentimientos).                                                                                             |
| Pasos              | Igual que CP-WEB-VIS-001, esperando un texto de la tabla (`ready`) antes de capturar.                                                                                                                                                                |
| Datos de prueba    | 13 pantallas (dashboard, users, professionals, professional-detalle, categories, services, payments, payment-detalle, promotions, professional-documents, contracts, audit-log, consent-audit) × 2 viewports × 2 temas; ver `e2e/visual/screens.ts`. |
| Resultado esperado | Diferencia ≤ 1 % de píxeles contra la baseline.                                                                                                                                                                                                      |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `admin-*`                                                                                                                                                                                                            |

### CP-WEB-VIS-005 — Estados vacío y error de una tabla

| Campo              | Contenido                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| ID                 | CP-WEB-VIS-005                                                                                   |
| Título             | `/admin/users` con lista vacía y con error 500 coincide con la baseline                          |
| Tipo / Nivel       | e2e visual / sistema                                                                             |
| Prioridad          | P2                                                                                               |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.1                                                     |
| Precondiciones     | Sesión admin; `page.route('**/api/backend/users?*')` responde `{data:[]}` (vacío) o 500 (error). |
| Pasos              | 1. Interceptar el fetch del browser.<br>2. Ir a `/admin/users`.<br>3. Capturar.                  |
| Datos de prueba    | 2 estados × 2 viewports × 2 temas = 8 capturas.                                                  |
| Resultado esperado | Diferencia ≤ 1 % de píxeles contra la baseline.                                                  |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `admin-users-vacio`, `admin-users-error`                         |

### CP-WEB-VIS-006 — Estabilidad: corridas consecutivas sin diferencias

| Campo              | Contenido                                                                  |
| ------------------ | -------------------------------------------------------------------------- |
| ID                 | CP-WEB-VIS-006                                                             |
| Título             | Tres corridas seguidas de `pnpm test:visual` sin cambios dan 0 diferencias |
| Tipo / Nivel       | e2e visual / sistema                                                       |
| Prioridad          | P2                                                                         |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.1                               |
| Precondiciones     | Baselines commiteadas; sin cambios de código entre corridas.               |
| Pasos              | Correr `pnpm test:visual` tres veces seguidas.                             |
| Datos de prueba    | 92 baselines + 1 setup de login por corrida.                               |
| Resultado esperado | 0 tests fallidos y 0 flaky en las 3 corridas.                              |
| Automatizado en    | `e2e/visual/visual.visual.ts` (todas) — resultado en el informe visual     |

### CP-WEB-VIS-007 — Pantallas del cliente de la ola W3b sin cambios visuales

| Campo              | Contenido                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-VIS-007                                                                                                                                                                                                                   |
| Título             | Pantallas del cliente de la ola W3b sin cambios visuales                                                                                                                                                                         |
| Tipo / Nivel       | e2e visual / sistema                                                                                                                                                                                                             |
| Prioridad          | P2                                                                                                                                                                                                                               |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.1; plan maestro §8a pantallas 2 a 8                                                                                                                                                   |
| Precondiciones     | `pnpm test:visual` (fake-backend `FAKE_SEED=visual` + `e2e/fake-backend/visual-w3b.mjs`, build standalone); sesión admin (`storageState`).                                                                                       |
| Pasos              | 1. Fijar tema y viewport.<br>2. Ir a la ruta (algunas con un paso previo: "Pagar", cupón aplicado).<br>3. Esperar fuentes y que no haya skeletons.<br>4. Capturar con `[data-visual-mask]` enmascarado (el iframe del checkout). |
| Datos de prueba    | mis-servicios-detalle (comparador), mis-contratos, mis-contratos-detalle, pagar-resumen, pagar-checkout, pagar-cupon, mis-pagos-metodos, mis-pagos-detalle-disputas, mis-pagos-recibo × 2 viewports × 2 temas = 36 capturas.     |
| Resultado esperado | Diferencia ≤ 1 % de píxeles contra la baseline; el contenido del iframe del checkout no participa de la comparación.                                                                                                             |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `mis-servicios-detalle`, `mis-contratos`, `mis-contratos-detalle`, `pagar-resumen`, `pagar-checkout`, `pagar-cupon`, `mis-pagos-metodos`, `mis-pagos-detalle-disputas`, `mis-pagos-recibo`       |

### CP-WEB-VIS-008 — Builder de presupuesto del profesional sin cambios visuales

| Campo              | Contenido                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| ID                 | CP-WEB-VIS-008                                                                                                                             |
| Título             | Builder de presupuesto del profesional sin cambios visuales                                                                                |
| Tipo / Nivel       | e2e visual / sistema                                                                                                                       |
| Prioridad          | P2                                                                                                                                         |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.1; plan maestro §8a pantalla 1                                                                  |
| Precondiciones     | `pnpm test:visual` (fake-backend `FAKE_SEED=visual` + `e2e/fake-backend/visual-w3b.mjs`, build standalone); sesión admin (`storageState`). |
| Pasos              | 1. Igual que CP-WEB-VIS-007, ruta `/pro/solicitudes/svc-visual-offer/presupuesto?request=req-visual-1`.                                    |
| Datos de prueba    | pro-presupuesto-builder × 2 viewports × 2 temas = 4 capturas.                                                                              |
| Resultado esperado | Diferencia ≤ 1 % de píxeles contra la baseline.                                                                                            |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `pro-presupuesto-builder`                                                                                  |

### CP-WEB-VIS-009 — Cola de disputas y de reembolsos manuales del staff sin cambios visuales

| Campo              | Contenido                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| ID                 | CP-WEB-VIS-009                                                                                                                             |
| Título             | Cola de disputas y de reembolsos manuales del staff sin cambios visuales                                                                   |
| Tipo / Nivel       | e2e visual / sistema                                                                                                                       |
| Prioridad          | P2                                                                                                                                         |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.1; plan maestro §8a pantalla 7                                                                  |
| Precondiciones     | `pnpm test:visual` (fake-backend `FAKE_SEED=visual` + `e2e/fake-backend/visual-w3b.mjs`, build standalone); sesión admin (`storageState`). |
| Pasos              | 1. Igual que CP-WEB-VIS-007, rutas `/admin/disputes` y `/admin/payments/manual-refunds`.                                                   |
| Datos de prueba    | admin-disputas y admin-reembolsos-manuales × 2 viewports × 2 temas = 8 capturas.                                                           |
| Resultado esperado | Diferencia ≤ 1 % de píxeles contra la baseline.                                                                                            |
| Automatizado en    | `e2e/visual/visual.visual.ts` — `admin-disputas`, `admin-reembolsos-manuales`                                                              |

### CP-WEB-VIS-010 — Baselines existentes actualizadas por el cambio intencional del menú

| Campo              | Contenido                                                                                                                                                                                                                                                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-VIS-010                                                                                                                                                                                                                                                                                                                                       |
| Título             | Baselines existentes actualizadas por el cambio intencional del menú                                                                                                                                                                                                                                                                                 |
| Tipo / Nivel       | e2e visual / regresión                                                                                                                                                                                                                                                                                                                               |
| Prioridad          | P2                                                                                                                                                                                                                                                                                                                                                   |
| Trazabilidad       | openspec/ecosystem/qa-doc-standard.md §3.8.4 (un cambio visual intencional actualiza la baseline en el mismo commit)                                                                                                                                                                                                                                 |
| Precondiciones     | `pnpm test:visual` (fake-backend `FAKE_SEED=visual` + `e2e/fake-backend/visual-w3b.mjs`, build standalone); sesión admin (`storageState`).                                                                                                                                                                                                           |
| Pasos              | 1. Correr `pnpm test:visual` con el menú nuevo: fallan las pantallas con sidebar (cliente, pro y admin) y mis-pagos.<br>2. Regenerar con `pnpm test:visual:update`.<br>3. Correr `pnpm test:visual` tres veces seguidas.                                                                                                                             |
| Datos de prueba    | Sidebar cliente con "Mis contratos", pro con "Contratos", admin con "Disputas"; `/mis-pagos` con el botón "Métodos de pago".                                                                                                                                                                                                                         |
| Resultado esperado | Se regeneraron las 18 baselines que superaron el umbral del 1 % (mis-pagos × 4, admin-payments móvil × 2 y las de escritorio de admin-audit-log, admin-categories, admin-consent-audit, admin-contracts, admin-professional-documents y admin-promotions); el resto quedó dentro del umbral y no se reescribió. Las 140 pasan 3/3 con 0 diferencias. |
| Automatizado en    | `e2e/visual/visual.visual.ts` — todas las pantallas con sidebar                                                                                                                                                                                                                                                                                      |

### CP-WEB-VIS-011 — Accesibilidad (axe) sin violaciones serious/critical en el catálogo visual

| Campo              | Contenido                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| ID                 | CP-WEB-VIS-011                                                                                                                       |
| Título             | Accesibilidad (axe) sin violaciones serious/critical en el catálogo visual                                                           |
| Tipo / Nivel       | e2e a11y / sistema                                                                                                                   |
| Prioridad          | P2                                                                                                                                   |
| Trazabilidad       | `.claude/rules/accessibility.md` (WCAG 2.1 AA); openspec/ecosystem/qa-doc-standard.md §3.8                                           |
| Precondiciones     | `pnpm test:visual` (fake-backend `FAKE_SEED=visual`, build standalone).                                                              |
| Pasos              | 1. Para cada pantalla de `screens.ts` × 2 viewports × 2 temas, cargar y esperar estado estable.<br>2. Correr `AxeBuilder.analyze()`. |
| Datos de prueba    | 35 pantallas × 4 = 140 escaneos.                                                                                                     |
| Resultado esperado | 0 violaciones con impacto serious o critical.                                                                                        |
| Automatizado en    | `e2e/visual/a11y.visual.ts`                                                                                                          |
