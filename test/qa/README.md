# QA — TekoApp-Frontend-Web

Documentación de pruebas según `openspec/ecosystem/qa-doc-standard.md` (base ISO/IEC/IEEE 29119-3, simplificada).

## Estructura

```
test/qa/
  README.md            este índice
  PLAN-DE-PRUEBAS.md   alcance, niveles, entornos, criterios y riesgos
  casos/               especificación de casos CP-WEB-<MOD>-NNN
    CP-UI.md           DataTable y EmptyState
    CP-ADMIN.md        tablas admin, formulario de promociones, combobox de consent-audit
    CP-LOC.md          mapa admin de ubicaciones
    CP-E2E.md          los 14 casos Playwright contra el fake-backend
    CP-AUTH.md         login/logout/errores (unitarias) y M1 e2e contra el backend real
    CP-ENUM.md         anti enumeración de cuentas (registro, login y pedidos de link)
    CP-PAL.md          paleta de búsqueda del panel (unitarias y e2e contra el fake-backend)
    CP-LEG.md          página pública /privacidad (unitarias y e2e contra el fake-backend)
    CP-CAP.md          captcha en login, registro, pedidos de correo, pago y solicitudes (unitarias, e2e simulado y visual)
    CP-SES.md          dispositivos y sesiones activas (unitarias y e2e contra el fake-backend)
    CP-MFA.md          verificación en dos pasos: BFF, login, pantalla de seguridad (unitarias, e2e simulado y visual)
    CP-CAT.md          M2 categorías e2e contra el backend real
    CP-ONB.md          M3 onboarding profesional, uploads e imágenes por presigned (backend real)
    CP-MKT.md          M4 marketplace cliente-profesional, IDOR y contrato de servicios (backend real)
    CP-BUD.md          M5 presupuesto multi-opción: builder del pro y comparador del cliente (W3b-1/2) más W3 por BFF
    CP-CTR.md          M5 contrato: pantallas de ver/firmar/PDF (W3b-3), firma secuencial, tercero y /admin/contracts (backend real)
    CP-PAY.md          M6 pagos, métodos, cupón, propina y recibo, disputas, reembolsos manuales y promos (backend real)
    CP-RAT.md          M7 calificaciones: crear, ver, editar, anónimo, IDOR y errores (backend real, W4)
    CP-TRK.md          M8 mapa/seguimiento por WebSocket y acceso a locations (backend real, W4)
    CP-CMP.md          M9 consentimientos, disclosure de IA, baja de cuenta y guards de analytics/roles (backend real, W4)
    CP-M2M.md          cliente de máquina de guardian: token, reintento, 503 e IP (unitarias y e2e simulado)
    CP-SEC.md          Headers de seguridad y CSP en Report-Only (W4)
    CP-GW.md           W3b-4 checkout embebido (iframe + postMessage + polling) contra la pasarela fake
    CP-A11Y.md         escaneo axe por página (backend real)
    CP-VIS.md          regresión visual toHaveScreenshot (fake-backend, baselines Windows/Chromium)
  informes/            un .md por ejecución real: AAAA-MM-DD_<tipo>_<rama-corta>.md
scripts/qa/report.mjs  generador de informes (Node, sin dependencias)
```

Los tests unitarios viven junto al código (`src/**/*.test.ts(x)`) y los e2e en `e2e/`.

## Cómo correr

| Comando                                              | Qué hace                                                                                                                                                                                                       |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm qa:unit`                                       | Vitest con reporter JSON y cobertura v8 (json-summary + html), luego genera el informe `unit`.                                                                                                                 |
| `pnpm qa:e2e`                                        | Playwright (reporter html + json) contra fake-backend + build de producción, luego genera el informe `e2e`.                                                                                                    |
| `pnpm qa:e2e-real`                                   | Playwright contra el **backend real** de e2e (`playwright.real.config.ts`, `e2e/real/`) + informe `e2e-real`. Requiere el backend arriba: `pnpm e2e:up && pnpm e2e:seed && pnpm e2e:serve` en TekoApp-Backend. |
| `pnpm test:visual` / `pnpm test:visual:update`       | Regresión visual (`playwright.visual.config.ts`, `e2e/visual/`): compara / regenera las baselines. Ver "Regresión visual" abajo.                                                                               |
| `pnpm test` / `pnpm test:e2e` / `pnpm test:e2e:real` | Corridas "crudas" sin informe.                                                                                                                                                                                 |

El e2e real sirve la Web en `http://localhost:3001` (no 127.0.0.1:3002): el `.env.e2e` del backend autoriza ese origen para el iframe y el `postMessage` del checkout fake (`PAYMENT_GATEWAY_TARGET_ORIGIN`).

Requisitos: Node >= 22, `pnpm install`, y para e2e `pnpm exec playwright install chromium`. El e2e ejecuta `pnpm build`, por lo que tarda unos minutos.

## Cómo regenerar un informe

El generador ejecuta el runner, lee el JSON y escribe el `.md`. Las secciones 1, 2 y 5 (resumen, resultados, evidencia) se generan; las secciones 3 (defectos), 4 (desvíos) y 6 (veredicto) se completan a mano y **se conservan** si se vuelve a correr el mismo día en la misma rama. Variable opcional: `QA_EXECUTOR` (ejecutor que figura en el encabezado).

Solo el `.md` se commitea. El JSON crudo, la cobertura HTML y el reporte HTML de Playwright quedan en `test/qa/informes/artefactos/` (ignorado por git).

## Convenciones

- Cada test creado o modificado lleva el encabezado de comentario del estándar §4 (suite, casos CP-, tipo, prioridad, precondiciones, trazabilidad). Los tests viejos se documentan al tocarlos; el inventario del informe cubre todos.
- Cada caso CP- tiene el campo "Automatizado en" con archivo y nombre real del test; el generador lo usa para cruzar CP- con resultados.
- Defectos: `DEF-WEB-NNN`.

## Regresión visual (`pnpm test:visual`)

- Config propia (`playwright.visual.config.ts`): levanta su fake-backend (puerto 4100, `FAKE_SEED=visual`, datos y fechas fijos) y el build standalone en el puerto 3101. No usa el backend real y **no está en el CI** (decisión de José: sin jobs pesados).
- 148 baselines en `e2e/visual/__screenshots__/` (pantalla × viewport 390×844 / 1440×900 × tema claro / oscuro, más vacío y error de una tabla). El seed de la ola W3b está en `e2e/fake-backend/visual-w3b.mjs` (ids `*-visual-*`); el iframe del checkout se enmascara con `[data-visual-mask]`.
- **Las baselines se generaron en Windows con Chromium** (sin sufijo de plataforma en el nombre). Si el CI corre en Linux, el render de fuentes y el antialiasing difieren: este proyecto debe correr **solo localmente**, o regenerar las baselines en Linux (`pnpm test:visual:update` en el runner) y commitearlas. No mezclar baselines de ambos SO.
- Un cambio visual intencional actualiza las baselines con `pnpm test:visual:update` **en el mismo commit**, con la razón en el mensaje.
- Set de revisión del orquestador: `VISUAL_REVIEW_DIR=<carpeta> pnpm test:visual` guarda además un PNG por captura en esa carpeta.
- Capturas de evidencia del e2e real: `captureScreen(page, name)` (`e2e/real/support/screens.ts`) guarda un `fullPage` en `test/qa/informes/artefactos/<corrida>/screens/` (variable `E2E_REAL_RUN`, por defecto `e2e-real`); se llama desde `visit`, `loginUi` y tras cada `page.goto` principal de los specs reales. Gitignoreado.
