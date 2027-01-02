# CP-BUD — Presupuesto multi-opción (M5)

Oleada W3. Contra el backend real de e2e (rama `test/e2e-w3-presupuesto-contrato-pagos`). Formato según `openspec/ecosystem/qa-doc-standard.md` §2; los archivos de test llevan el encabezado de §4.

**Pantallas (W3b-1 y W3b-2).** El builder del profesional vive en `/pro/solicitudes/[serviceId]/presupuesto` (enlace "Presupuestar" en cada fila de Solicitudes: primero crea la oferta y después arma las opciones, con catálogo de materiales). El comparador y la elección del cliente viven en el hub `/mis-servicios/[id]` (título del servicio en `/mis-servicios`): opciones lado a lado, "Menor precio" calculado en la Web y confirmación antes de elegir. Los casos 101..103 (BFF) son de la oleada W3; 201+ (e2e por UI) y 301+ (unitarias) son de W3b.

**Defectos de backend (corregidos 2026-11-21):** DEF-BE-053 (el pro no podía listar su propia oferta) y DEF-BE-054 (la oferta no traía el nombre del profesional): ya son casos normales (CP-WEB-BUD-204 y 214, sin `test.fail`).

| ID             | Título                                                                                                         | Tipo                                      | Prio |
| -------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ---- |
| CP-WEB-BUD-101 | el pro arma un presupuesto multi-opcion y el cliente compara y elige                                           | e2e (backend real, BFF)                   | P1   |
| CP-WEB-BUD-102 | elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                           | e2e (backend real, BFF)                   | P1   |
| CP-WEB-BUD-103 | aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                 | e2e (backend real, BFF)                   | P0   |
| CP-WEB-BUD-301 | precarga las opciones guardadas y muestra el total en PYG                                                      | unitaria                                  | P1   |
| CP-WEB-BUD-302 | valida que la opción tenga nombre y que el renglón tenga detalle antes de enviar                               | unitaria                                  | P1   |
| CP-WEB-BUD-303 | envía el set completo con el catálogo y recalcula el total al editar                                           | unitaria                                  | P1   |
| CP-WEB-BUD-304 | muestra el estado vacío del catálogo cuando no hay materiales                                                  | unitaria                                  | P1   |
| CP-WEB-BUD-305 | muestra error con reintento cuando falla la carga                                                              | unitaria                                  | P1   |
| CP-WEB-BUD-311 | muestra las opciones lado a lado con total PYG y marca la de menor precio                                      | unitaria                                  | P1   |
| CP-WEB-BUD-312 | elige una opción tras confirmar y refresca el estado                                                           | unitaria                                  | P1   |
| CP-WEB-BUD-313 | muestra el mensaje del backend ante un 409 y no marca ninguna opción                                           | unitaria                                  | P1   |
| CP-WEB-BUD-314 | no ofrece elegir cuando la oferta ya no está pendiente                                                         | unitaria                                  | P1   |
| CP-WEB-BUD-315 | muestra el estado vacío y el de error con reintento                                                            | unitaria                                  | P1   |
| CP-WEB-BUD-316 | muestra el servicio y el estado vacío cuando no hay ofertas                                                    | unitaria                                  | P1   |
| CP-WEB-BUD-317 | lista cada oferta con su comparador y el enlace al perfil del profesional                                      | unitaria                                  | P1   |
| CP-WEB-BUD-318 | muestra un error con reintento si el servicio no carga                                                         | unitaria                                  | P1   |
| CP-WEB-BUD-201 | el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales              | e2e (backend real, UI) + a11y             | P1   |
| CP-WEB-BUD-202 | ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton | e2e (backend real, UI) + a11y             | P1   |
| CP-WEB-BUD-203 | otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza                                           | e2e (backend real, BFF)                   | P0   |
| CP-WEB-BUD-204 | DEF-BE-053: el profesional puede listar su propia oferta de un servicio                                        | e2e (backend real, corregido): DEF-BE-053 | P2   |
| CP-WEB-BUD-211 | el cliente compara las opciones lado a lado y elige Premium                                                    | e2e (backend real, UI) + a11y             | P1   |
| CP-WEB-BUD-212 | si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca                                       | e2e (backend real, UI) + a11y             | P1   |
| CP-WEB-BUD-213 | estados vacio y error: servicio sin ofertas y servicio ajeno                                                   | e2e (backend real, UI) + a11y             | P1   |
| CP-WEB-BUD-214 | DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta                  | e2e (backend real, corregido): DEF-BE-054 | P2   |

### CP-WEB-BUD-101 — el pro arma un presupuesto multi-opcion y el cliente compara y elige

| Campo              | Contenido                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-101                                                                                                                                                                                                                                                                  |
| Título             | el pro arma un presupuesto multi-opcion y el cliente compara y elige                                                                                                                                                                                                            |
| Tipo / Nivel       | e2e (backend real, BFF)                                                                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                                                                                              |
| Trazabilidad       | Plan maestro M5; openspec multi-option-quotes                                                                                                                                                                                                                                   |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`) y Next standalone (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida. El cliente solicita en la UI y el pro tiene una oferta. |
| Pasos              | 1. El cliente solicita un servicio sin tarifa por hora en `/solicitar`.<br>2. El pro crea la oferta y carga un presupuesto de 2 opciones (Básico y Premium) por BFF.<br>3. El cliente lista las opciones y las compara.<br>4. El cliente elige Premium.                         |
| Datos de prueba    | Montos en PYG; títulos y códigos con sufijo único por corrida (`RUN_ID`).                                                                                                                                                                                                       |
| Resultado esperado | Básico 160.000 y Premium 270.000 (cada total = suma de renglones); tras elegir queda marcada solo Premium.                                                                                                                                                                      |
| Automatizado en    | `e2e/real/presupuesto-contrato.spec.ts` — `CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige`                                                                                                                                                 |

### CP-WEB-BUD-102 — elegir de nuevo una oferta que ya no esta PENDING responde 409 claro

| Campo              | Contenido                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-102                                                                                                                                                                                                                                                                  |
| Título             | elegir de nuevo una oferta que ya no esta PENDING responde 409 claro                                                                                                                                                                                                            |
| Tipo / Nivel       | e2e (backend real, BFF)                                                                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                                                                                              |
| Trazabilidad       | Contrato W3 (PATCH select de oferta no PENDING → 409)                                                                                                                                                                                                                           |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`) y Next standalone (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida. Presupuesto con una opción elegida y contrato generado. |
| Pasos              | 1. Elegir Premium y generar el contrato.<br>2. Intentar elegir Básico sobre la misma oferta.                                                                                                                                                                                    |
| Datos de prueba    | Montos en PYG; títulos y códigos con sufijo único por corrida (`RUN_ID`).                                                                                                                                                                                                       |
| Resultado esperado | 409 con mensaje legible (sin stack ni "Internal"); la opción elegida sigue siendo Premium.                                                                                                                                                                                      |
| Automatizado en    | `e2e/real/presupuesto-contrato.spec.ts` — `CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro`                                                                                                                                                 |

### CP-WEB-BUD-103 — aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige

| Campo              | Contenido                                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-103                                                                                                                                                                                                                                    |
| Título             | aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige                                                                                                                                                                    |
| Tipo / Nivel       | e2e (backend real, BFF)                                                                                                                                                                                                                           |
| Prioridad          | P0                                                                                                                                                                                                                                                |
| Trazabilidad       | IDOR; contrato W3                                                                                                                                                                                                                                 |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`) y Next standalone (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida. Presupuesto de cliente_a. |
| Pasos              | 1. cliente_b hace GET de las opciones y PATCH select.<br>2. El pro intenta elegir una opción.<br>3. El dueño cancela el servicio (limpieza).                                                                                                      |
| Datos de prueba    | Montos en PYG; títulos y códigos con sufijo único por corrida (`RUN_ID`).                                                                                                                                                                         |
| Resultado esperado | 403/404 sin filtrar datos del presupuesto (no aparece "Caño"); el pro no puede elegir.                                                                                                                                                            |
| Automatizado en    | `e2e/real/presupuesto-contrato.spec.ts` — `CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige`                                                                                                         |

### CP-WEB-BUD-301 — precarga las opciones guardadas y muestra el total en PYG

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-301                                                                                                                                                                                                   |
| Título             | precarga las opciones guardadas y muestra el total en PYG                                                                                                                                                        |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 1; DTO ReplaceBudgetOptionsRequestDTO                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET/PUT de budget-options y GET /material-catalog.                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: precarga las opciones guardadas y muestra el total en PYG.                                                                                                                                |
| Automatizado en    | `src/features/budgets/components/budget-builder.test.tsx` — `precarga las opciones guardadas y muestra el total en PYG`                                                                                          |

### CP-WEB-BUD-302 — valida que la opción tenga nombre y que el renglón tenga detalle antes de enviar

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-302                                                                                                                                                                                                   |
| Título             | valida que la opción tenga nombre y que el renglón tenga detalle antes de enviar                                                                                                                                 |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 1; DTO ReplaceBudgetOptionsRequestDTO                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET/PUT de budget-options y GET /material-catalog.                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: valida que la opción tenga nombre y que el renglón tenga detalle antes de enviar.                                                                                                         |
| Automatizado en    | `src/features/budgets/components/budget-builder.test.tsx` — `valida que la opción tenga nombre y que el renglón tenga detalle antes de enviar`                                                                   |

### CP-WEB-BUD-303 — envía el set completo con el catálogo y recalcula el total al editar

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-303                                                                                                                                                                                                   |
| Título             | envía el set completo con el catálogo y recalcula el total al editar                                                                                                                                             |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 1; DTO ReplaceBudgetOptionsRequestDTO                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET/PUT de budget-options y GET /material-catalog.                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: envía el set completo con el catálogo y recalcula el total al editar.                                                                                                                     |
| Automatizado en    | `src/features/budgets/components/budget-builder.test.tsx` — `envía el set completo con el catálogo y recalcula el total al editar`                                                                               |

### CP-WEB-BUD-304 — muestra el estado vacío del catálogo cuando no hay materiales

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-304                                                                                                                                                                                                   |
| Título             | muestra el estado vacío del catálogo cuando no hay materiales                                                                                                                                                    |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 1; DTO ReplaceBudgetOptionsRequestDTO                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET/PUT de budget-options y GET /material-catalog.                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: muestra el estado vacío del catálogo cuando no hay materiales.                                                                                                                            |
| Automatizado en    | `src/features/budgets/components/budget-builder.test.tsx` — `muestra el estado vacío del catálogo cuando no hay materiales`                                                                                      |

### CP-WEB-BUD-305 — muestra error con reintento cuando falla la carga

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-305                                                                                                                                                                                                   |
| Título             | muestra error con reintento cuando falla la carga                                                                                                                                                                |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 1; DTO ReplaceBudgetOptionsRequestDTO                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET/PUT de budget-options y GET /material-catalog.                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: muestra error con reintento cuando falla la carga.                                                                                                                                        |
| Automatizado en    | `src/features/budgets/components/budget-builder.test.tsx` — `muestra error con reintento cuando falla la carga`                                                                                                  |

### CP-WEB-BUD-311 — muestra las opciones lado a lado con total PYG y marca la de menor precio

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-311                                                                                                                                                                                                   |
| Título             | muestra las opciones lado a lado con total PYG y marca la de menor precio                                                                                                                                        |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 2; select de oferta no PENDING -> 409                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET budget-options y PATCH select.                                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: muestra las opciones lado a lado con total PYG y marca la de menor precio.                                                                                                                |
| Automatizado en    | `src/features/budgets/components/budget-comparator.test.tsx` — `muestra las opciones lado a lado con total PYG y marca la de menor precio`                                                                       |

### CP-WEB-BUD-312 — elige una opción tras confirmar y refresca el estado

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-312                                                                                                                                                                                                   |
| Título             | elige una opción tras confirmar y refresca el estado                                                                                                                                                             |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 2; select de oferta no PENDING -> 409                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET budget-options y PATCH select.                                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: elige una opción tras confirmar y refresca el estado.                                                                                                                                     |
| Automatizado en    | `src/features/budgets/components/budget-comparator.test.tsx` — `elige una opción tras confirmar y refresca el estado`                                                                                            |

### CP-WEB-BUD-313 — muestra el mensaje del backend ante un 409 y no marca ninguna opción

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-313                                                                                                                                                                                                   |
| Título             | muestra el mensaje del backend ante un 409 y no marca ninguna opción                                                                                                                                             |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 2; select de oferta no PENDING -> 409                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET budget-options y PATCH select.                                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: muestra el mensaje del backend ante un 409 y no marca ninguna opción.                                                                                                                     |
| Automatizado en    | `src/features/budgets/components/budget-comparator.test.tsx` — `muestra el mensaje del backend ante un 409 y no marca ninguna opción`                                                                            |

### CP-WEB-BUD-314 — no ofrece elegir cuando la oferta ya no está pendiente

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-314                                                                                                                                                                                                   |
| Título             | no ofrece elegir cuando la oferta ya no está pendiente                                                                                                                                                           |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 2; select de oferta no PENDING -> 409                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET budget-options y PATCH select.                                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: no ofrece elegir cuando la oferta ya no está pendiente.                                                                                                                                   |
| Automatizado en    | `src/features/budgets/components/budget-comparator.test.tsx` — `no ofrece elegir cuando la oferta ya no está pendiente`                                                                                          |

### CP-WEB-BUD-315 — muestra el estado vacío y el de error con reintento

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-315                                                                                                                                                                                                   |
| Título             | muestra el estado vacío y el de error con reintento                                                                                                                                                              |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 2; select de oferta no PENDING -> 409                                                                                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET budget-options y PATCH select.                                                                                                                                             |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: muestra el estado vacío y el de error con reintento.                                                                                                                                      |
| Automatizado en    | `src/features/budgets/components/budget-comparator.test.tsx` — `muestra el estado vacío y el de error con reintento`                                                                                             |

### CP-WEB-BUD-316 — muestra el servicio y el estado vacío cuando no hay ofertas

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-316                                                                                                                                                                                                   |
| Título             | muestra el servicio y el estado vacío cuando no hay ofertas                                                                                                                                                      |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 2                                                                                                                                                                                      |
| Precondiciones     | Vitest + Testing Library; msw con GET services/:id, services/:id/requests y budget-options.                                                                                                                      |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: muestra el servicio y el estado vacío cuando no hay ofertas.                                                                                                                              |
| Automatizado en    | `src/features/my-services/components/client-service-view.test.tsx` — `muestra el servicio y el estado vacío cuando no hay ofertas`                                                                               |

### CP-WEB-BUD-317 — lista cada oferta con su comparador y el enlace al perfil del profesional

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-317                                                                                                                                                                                                   |
| Título             | lista cada oferta con su comparador y el enlace al perfil del profesional                                                                                                                                        |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 2                                                                                                                                                                                      |
| Precondiciones     | Vitest + Testing Library; msw con GET services/:id, services/:id/requests y budget-options.                                                                                                                      |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: lista cada oferta con su comparador y el enlace al perfil del profesional.                                                                                                                |
| Automatizado en    | `src/features/my-services/components/client-service-view.test.tsx` — `lista cada oferta con su comparador y el enlace al perfil del profesional`                                                                 |

### CP-WEB-BUD-318 — muestra un error con reintento si el servicio no carga

| Campo              | Contenido                                                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-318                                                                                                                                                                                                   |
| Título             | muestra un error con reintento si el servicio no carga                                                                                                                                                           |
| Tipo / Nivel       | unitaria                                                                                                                                                                                                         |
| Prioridad          | P1                                                                                                                                                                                                               |
| Trazabilidad       | Plan maestro §8a pantalla 2                                                                                                                                                                                      |
| Precondiciones     | Vitest + Testing Library; msw con GET services/:id, services/:id/requests y budget-options.                                                                                                                      |
| Pasos              | 1. Montar el componente con el escenario de msw descrito en el título.<br>2. Ejecutar la interacción del título (clicks, formularios) o esperar el estado.<br>3. Verificar en pantalla y en la petición enviada. |
| Datos de prueba    | Fixtures del propio test (montos PYG, ids fijos).                                                                                                                                                                |
| Resultado esperado | Se cumple lo descrito: muestra un error con reintento si el servicio no carga.                                                                                                                                   |
| Automatizado en    | `src/features/my-services/components/client-service-view.test.tsx` — `muestra un error con reintento si el servicio no carga`                                                                                    |

### CP-WEB-BUD-319 — en el marketplace muestra la dirección reducida marcada como zona aproximada

| Campo              | Contenido                                                                                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-319                                                                                                                                |
| Título             | en el marketplace muestra la dirección reducida marcada como zona aproximada                                                                  |
| Tipo / Nivel       | unitaria                                                                                                                                      |
| Prioridad          | P1                                                                                                                                            |
| Trazabilidad       | Roadmap Fase S, S2 API3 (respuestas con campos explícitos)                                                                                    |
| Precondiciones     | Vitest + Testing Library; msw con GET services/:id y professionals/me.                                                                        |
| Pasos              | 1. Montar `ProBudgetScreen` sin oferta previa.<br>2. Esperar la carga del servicio.<br>3. Verificar el subtítulo con la dirección.            |
| Datos de prueba    | Fixtures del propio test (ids fijos).                                                                                                         |
| Resultado esperado | Con `isLocationApproximate: true` el subtítulo muestra "barrio, ciudad · zona aproximada".                                                    |
| Automatizado en    | `src/features/budgets/components/pro-budget-screen.test.tsx` — `en el marketplace muestra la dirección reducida marcada como zona aproximada` |

### CP-WEB-BUD-320 — con la dirección completa (respuesta sin el indicador) la muestra tal cual

| Campo              | Contenido                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-320                                                                                                                              |
| Título             | con la dirección completa (respuesta sin el indicador) la muestra tal cual                                                                  |
| Tipo / Nivel       | unitaria                                                                                                                                    |
| Prioridad          | P1                                                                                                                                          |
| Trazabilidad       | Roadmap Fase S, S2 API3 (respuestas con campos explícitos)                                                                                  |
| Precondiciones     | Vitest + Testing Library; msw con GET services/:id y professionals/me.                                                                      |
| Pasos              | 1. Montar `ProBudgetScreen` sin oferta previa.<br>2. Esperar la carga del servicio.<br>3. Verificar el subtítulo con la dirección.          |
| Datos de prueba    | Fixtures del propio test (ids fijos).                                                                                                       |
| Resultado esperado | Sin el indicador (respuesta completa o backend anterior) la dirección se muestra sin la marca de zona aproximada.                           |
| Automatizado en    | `src/features/budgets/components/pro-budget-screen.test.tsx` — `con la dirección completa (respuesta sin el indicador) la muestra tal cual` |

### CP-WEB-BUD-201 — el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales

| Campo              | Contenido                                                                                                                                                                                                                                                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ID                 | CP-WEB-BUD-201                                                                                                                                                                                                                                                                                                                                                           |
| Título             | el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales                                                                                                                                                                                                                                                                        |
| Tipo / Nivel       | e2e (backend real, UI) + a11y                                                                                                                                                                                                                                                                                                                                            |
| Prioridad          | P1                                                                                                                                                                                                                                                                                                                                                                       |
| Trazabilidad       | Plan maestro §8a pantalla 1; PUT budget-options (total server-side)                                                                                                                                                                                                                                                                                                      |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida (`RUN`). Servicio publicado por el cliente y un material activo en el catálogo (alta por admin). |
| Pasos              | 1. El pro abre `/pro/solicitudes`, ubica el servicio y pulsa "Presupuestar".<br>2. Crea la oferta (precio y mensaje).<br>3. Guarda vacío: se ven los errores de validación.<br>4. Arma "Básico" (2 renglones) y "Premium" (renglón manual + material del catálogo) y guarda.<br>5. Recarga la página.                                                                    |
| Datos de prueba    | Caño PVC 4 × 15.000 + mano de obra 100.000; Premium 150.000 + 2 × 55.000 (catálogo).                                                                                                                                                                                                                                                                                     |
| Resultado esperado | Vista previa Gs. 160.000 y Gs. 260.000; el cliente (API) ve esos totales y el renglón con `catalogItemReferenceId`; al recargar se conserva lo guardado; axe 0 serious/critical.                                                                                                                                                                                         |
| Automatizado en    | `e2e/real/w3b-1-presupuesto-builder.spec.ts` — `CP-WEB-BUD-201 el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales`                                                                                                                                                                                                        |

### CP-WEB-BUD-202 — ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton

| Campo              | Contenido                                                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-202                                                                                                                                                                                                                                                                   |
| Título             | ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton                                                                                                                                                                   |
| Tipo / Nivel       | e2e (backend real, UI) + a11y                                                                                                                                                                                                                                                    |
| Prioridad          | P1                                                                                                                                                                                                                                                                               |
| Trazabilidad       | POST /services/:id/requests duplicado -> 409; límite de opciones por categoría (3)                                                                                                                                                                                               |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida (`RUN`). |
| Pasos              | 1. El pro ya ofertó por API sobre el servicio.<br>2. Abre el builder sin `?request=` y crea la oferta otra vez.<br>3. Abre el builder con la oferta existente y agrega opciones.                                                                                                 |
| Datos de prueba    | Servicio con una oferta previa del pro.                                                                                                                                                                                                                                          |
| Resultado esperado | Mensaje "Ya ofertaste sobre este servicio…"; al llegar a 3 opciones el botón "Agregar opción" queda deshabilitado con "Máximo de 3 opciones".                                                                                                                                    |
| Automatizado en    | `e2e/real/w3b-1-presupuesto-builder.spec.ts` — `CP-WEB-BUD-202 ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton`                                                                                                   |

### CP-WEB-BUD-203 — otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza

| Campo              | Contenido                                                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-203                                                                                                                                                                                                                                                                   |
| Título             | otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza                                                                                                                                                                                                             |
| Tipo / Nivel       | e2e (backend real, BFF)                                                                                                                                                                                                                                                          |
| Prioridad          | P0                                                                                                                                                                                                                                                                               |
| Trazabilidad       | IDOR: PUT de presupuesto solo del profesional autor                                                                                                                                                                                                                              |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida (`RUN`). |
| Pasos              | 1. El pro oferta sobre el servicio del cliente.<br>2. El cliente intenta `PUT` del presupuesto de esa oferta.                                                                                                                                                                    |
| Datos de prueba    | Opción "Hack" con un renglón.                                                                                                                                                                                                                                                    |
| Resultado esperado | 403 o 404: el cliente no puede escribir el presupuesto del pro.                                                                                                                                                                                                                  |
| Automatizado en    | `e2e/real/w3b-1-presupuesto-builder.spec.ts` — `CP-WEB-BUD-203 otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza`                                                                                                                                             |

### CP-WEB-BUD-204 — DEF-BE-053: el profesional puede listar su propia oferta de un servicio

| Campo              | Contenido                                                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-204                                                                                                                                                                                                                                                                   |
| Título             | DEF-BE-053: el profesional puede listar su propia oferta de un servicio                                                                                                                                                                                                          |
| Tipo / Nivel       | e2e (backend real, corregido): DEF-BE-053                                                                                                                                                                                                                                        |
| Prioridad          | P2                                                                                                                                                                                                                                                                               |
| Trazabilidad       | DEF-BE-053                                                                                                                                                                                                                                                                       |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida (`RUN`). |
| Pasos              | 1. El pro oferta sobre un servicio (201).<br>2. El pro hace `GET /services/:id/requests`.                                                                                                                                                                                        |
| Datos de prueba    | Servicio con una oferta del pro.                                                                                                                                                                                                                                                 |
| Resultado esperado | 200 con su propia oferta (el backend ya devuelve solo las ofertas del profesional autor). Corregido; ya no es `test.fail`.                                                                                                                                                       |
| Automatizado en    | `e2e/real/w3b-1-presupuesto-builder.spec.ts` — `CP-WEB-BUD-204 DEF-BE-053: el profesional puede listar su propia oferta de un servicio`                                                                                                                                          |

### CP-WEB-BUD-211 — el cliente compara las opciones lado a lado y elige Premium

| Campo              | Contenido                                                                                                                                                                                                                                                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-211                                                                                                                                                                                                                                                                                                                          |
| Título             | el cliente compara las opciones lado a lado y elige Premium                                                                                                                                                                                                                                                                             |
| Tipo / Nivel       | e2e (backend real, UI) + a11y                                                                                                                                                                                                                                                                                                           |
| Prioridad          | P1                                                                                                                                                                                                                                                                                                                                      |
| Trazabilidad       | Plan maestro §8a pantalla 2; select acepta la oferta y rechaza las demás                                                                                                                                                                                                                                                                |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida (`RUN`). Oferta con presupuesto Básico/Premium cargada por API. |
| Pasos              | 1. El cliente abre `/mis-servicios` y entra al servicio por su título.<br>2. Compara las dos opciones lado a lado.<br>3. Pulsa "Elegir Premium" y confirma.<br>4. Pulsa "Ir al contrato".                                                                                                                                               |
| Datos de prueba    | Básico 160.000 (2 h) y Premium 270.000 (3 h).                                                                                                                                                                                                                                                                                           |
| Resultado esperado | Totales en PYG; "Menor precio" solo en Básico y ambas en la misma fila; tras confirmar queda "Elegida" en Premium y el servicio ACCEPTED; navega a `/mis-contratos/[id]`.                                                                                                                                                               |
| Automatizado en    | `e2e/real/w3b-2-comparador.spec.ts` — `CP-WEB-BUD-211 el cliente compara las opciones lado a lado y elige Premium`                                                                                                                                                                                                                      |

### CP-WEB-BUD-212 — si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca

| Campo              | Contenido                                                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-212                                                                                                                                                                                                                                                                   |
| Título             | si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca                                                                                                                                                                                                         |
| Tipo / Nivel       | e2e (backend real, UI) + a11y                                                                                                                                                                                                                                                    |
| Prioridad          | P1                                                                                                                                                                                                                                                                               |
| Trazabilidad       | Select de oferta no PENDING -> 409 con mensaje                                                                                                                                                                                                                                   |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida (`RUN`). |
| Pasos              | 1. El cliente abre el detalle con ambas opciones.<br>2. Otra sesión elige Básico por API.<br>3. El cliente elige Premium desde la pantalla (ya desactualizada).                                                                                                                  |
| Datos de prueba    | Dos sesiones del mismo cliente.                                                                                                                                                                                                                                                  |
| Resultado esperado | Toast con el motivo del backend (sin "Error 409"); la pantalla se refresca y muestra "Elegida" en Básico sin permitir elegir otra.                                                                                                                                               |
| Automatizado en    | `e2e/real/w3b-2-comparador.spec.ts` — `CP-WEB-BUD-212 si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca`                                                                                                                                                  |

### CP-WEB-BUD-213 — estados vacio y error: servicio sin ofertas y servicio ajeno

| Campo              | Contenido                                                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-213                                                                                                                                                                                                                                                                   |
| Título             | estados vacio y error: servicio sin ofertas y servicio ajeno                                                                                                                                                                                                                     |
| Tipo / Nivel       | e2e (backend real, UI) + a11y                                                                                                                                                                                                                                                    |
| Prioridad          | P1                                                                                                                                                                                                                                                                               |
| Trazabilidad       | Estados vacío y error; aislamiento de servicio ajeno                                                                                                                                                                                                                             |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida (`RUN`). |
| Pasos              | 1. El cliente abre el detalle de un servicio sin ofertas.<br>2. cliente_b abre el mismo detalle.                                                                                                                                                                                 |
| Datos de prueba    | Servicio sin ofertas de cliente_a.                                                                                                                                                                                                                                               |
| Resultado esperado | Vacío: "Todavía no recibiste ofertas". Ajeno: no se muestra el contenido del servicio (el backend responde 403/404).                                                                                                                                                             |
| Automatizado en    | `e2e/real/w3b-2-comparador.spec.ts` — `CP-WEB-BUD-213 estados vacio y error: servicio sin ofertas y servicio ajeno`                                                                                                                                                              |

### CP-WEB-BUD-214 — DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta

| Campo              | Contenido                                                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-214                                                                                                                                                                                                                                                                   |
| Título             | DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta                                                                                                                                                                                    |
| Tipo / Nivel       | e2e (backend real, corregido): DEF-BE-054                                                                                                                                                                                                                                        |
| Prioridad          | P2                                                                                                                                                                                                                                                                               |
| Trazabilidad       | DEF-BE-054                                                                                                                                                                                                                                                                       |
| Precondiciones     | Stack e2e del Backend arriba y sembrado (rama `test/e2e-w3-presupuesto-contrato-pagos`, `PAYMENT_GATEWAY_PROVIDER=fake`) y Next en `http://localhost:3001` (`playwright.real.config.ts`); fixtures cliente_a, cliente_b, pro_aprobado y admin; datos únicos por corrida (`RUN`). |
| Pasos              | 1. El cliente lista `GET /services/:id/requests` de un servicio con oferta.<br>2. Lee `professional.user`.                                                                                                                                                                       |
| Datos de prueba    | Oferta de pro_aprobado.                                                                                                                                                                                                                                                          |
| Resultado esperado | Nombre y apellido del profesional en `professional.user`. Corregido; ya no es `test.fail`.                                                                                                                                                                                       |
| Automatizado en    | `e2e/real/w3b-2-comparador.spec.ts` — `CP-WEB-BUD-214 DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta`                                                                                                                             |

## H-06 — Presupuesto con ítems a elección y adicionales (2027-01-02)

### CP-WEB-BUD-321 — El cliente elige alternativa y opcionales; se mandan solo referencias y se muestra el total del servidor

| Campo              | Contenido                                                                                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-321                                                                                                                                                                                                                                                            |
| Título             | El cliente elige alternativa y opcionales; se mandan solo referencias y se muestra el total del servidor                                                                                                                                                                  |
| Tipo / Nivel       | unitaria (componente + MSW)                                                                                                                                                                                                                                               |
| Prioridad          | P1                                                                                                                                                                                                                                                                        |
| Trazabilidad       | Matriz S2 H-06 (Backend #116); el total definitivo lo calcula el backend                                                                                                                                                                                                  |
| Precondiciones     | Handlers MSW del caso; sin backend real.                                                                                                                                                                                                                                  |
| Pasos              | Renderizar la pantalla, interactuar como indica el test y observar el request y la UI.                                                                                                                                                                                    |
| Datos de prueba    | Opción con base obligatoria, repuesto en 2 alternativas y un opcional                                                                                                                                                                                                     |
| Resultado esperado | Rango "Entre ... y ..."; el diálogo agrupa con fieldset/legend, radio marcado por defecto en la primera alternativa; el estimado cambia al elegir; el PATCH lleva solo `selectedItemReferenceIds`; la tarjeta muestra el total devuelto y "No incluido" en lo no elegido. |
| Automatizado en    | `src/features/budgets/components/budget-comparator.test.tsx`                                                                                                                                                                                                              |

### CP-WEB-BUD-322 — Reglas del armado y estimados de selección

| Campo              | Contenido                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-322                                                                                            |
| Título             | Reglas del armado y estimados de selección                                                                |
| Tipo / Nivel       | unitaria (componente + MSW)                                                                               |
| Prioridad          | P1                                                                                                        |
| Trazabilidad       | Matriz S2 H-06 (Backend #116); el total definitivo lo calcula el backend                                  |
| Precondiciones     | Handlers MSW del caso; sin backend real.                                                                  |
| Pasos              | Renderizar la pantalla, interactuar como indica el test y observar el request y la UI.                    |
| Datos de prueba    | Ítems con y sin grupo                                                                                     |
| Resultado esperado | Errores `groupRequired`, `groupTooSmall`, `onlyOptional`; rango mínimo/máximo y estimado local correctos. |
| Automatizado en    | `src/features/budgets/schemas.test.ts`                                                                    |

### CP-WEB-BUD-323 — El cliente acepta parcialmente un presupuesto adicional

| Campo              | Contenido                                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-323                                                                                                 |
| Título             | El cliente acepta parcialmente un presupuesto adicional                                                        |
| Tipo / Nivel       | unitaria (componente + MSW)                                                                                    |
| Prioridad          | P1                                                                                                             |
| Trazabilidad       | Matriz S2 H-06 (Backend #116); el total definitivo lo calcula el backend                                       |
| Precondiciones     | Handlers MSW del caso; sin backend real.                                                                       |
| Pasos              | Renderizar la pantalla, interactuar como indica el test y observar el request y la UI.                         |
| Datos de prueba    | Adicional pendiente con alternativas y opcional                                                                |
| Resultado esperado | Estado en texto ("Pendiente de tu respuesta"); el POST accept lleva solo las referencias elegidas, sin montos. |
| Automatizado en    | `src/features/budgets/components/additional-budgets-client-section.test.tsx`                                   |

### CP-WEB-BUD-324 — Estados de los adicionales con texto y total aceptado

| Campo              | Contenido                                                                                                                    |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-324                                                                                                               |
| Título             | Estados de los adicionales con texto y total aceptado                                                                        |
| Tipo / Nivel       | unitaria (componente + MSW)                                                                                                  |
| Prioridad          | P1                                                                                                                           |
| Trazabilidad       | Matriz S2 H-06 (Backend #116); el total definitivo lo calcula el backend                                                     |
| Precondiciones     | Handlers MSW del caso; sin backend real.                                                                                     |
| Pasos              | Renderizar la pantalla, interactuar como indica el test y observar el request y la UI.                                       |
| Datos de prueba    | Un adicional aceptado y uno rechazado                                                                                        |
| Resultado esperado | "Aceptado" con total aceptado y renglones "No incluido"; "Rechazado" sin acciones; sección oculta con el servicio pendiente. |
| Automatizado en    | `src/features/budgets/components/additional-budgets-client-section.test.tsx`                                                 |

### CP-WEB-BUD-325 — El profesional asignado envía un presupuesto adicional

| Campo              | Contenido                                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-325                                                                                                 |
| Título             | El profesional asignado envía un presupuesto adicional                                                         |
| Tipo / Nivel       | unitaria (componente + MSW)                                                                                    |
| Prioridad          | P1                                                                                                             |
| Trazabilidad       | Matriz S2 H-06 (Backend #116); el total definitivo lo calcula el backend                                       |
| Precondiciones     | Handlers MSW del caso; sin backend real.                                                                       |
| Pasos              | Renderizar la pantalla, interactuar como indica el test y observar el request y la UI.                         |
| Datos de prueba    | Servicio en curso y servicio completado                                                                        |
| Resultado esperado | POST con `selectionType` por renglón; aviso de precio pactado fijo; sin formulario con el servicio completado. |
| Automatizado en    | `src/features/budgets/components/pro-additional-budget-screen.test.tsx`                                        |

### CP-WEB-BUD-326 — Precio fijado tras aceptar y acceso al adicional

| Campo              | Contenido                                                                                                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ID                 | CP-WEB-BUD-326                                                                                                                                                                          |
| Título             | Precio fijado tras aceptar y acceso al adicional                                                                                                                                        |
| Tipo / Nivel       | unitaria (componente + MSW)                                                                                                                                                             |
| Prioridad          | P1                                                                                                                                                                                      |
| Trazabilidad       | Matriz S2 H-06 (Backend #116); el total definitivo lo calcula el backend                                                                                                                |
| Precondiciones     | Handlers MSW del caso; sin backend real.                                                                                                                                                |
| Pasos              | Renderizar la pantalla, interactuar como indica el test y observar el request y la UI.                                                                                                  |
| Datos de prueba    | Servicios ACCEPTED / IN_PROGRESS                                                                                                                                                        |
| Resultado esperado | Acción "Presupuesto adicional" hacia `/pro/servicios/:id/adicional`; el cliente ve "El precio quedó fijado al aceptar" y la sección de adicionales. No existe edición de precio en Web. |
| Automatizado en    | `src/features/professional-services/components/my-services-table.test.tsx`, `src/features/my-services/components/client-service-view.test.tsx`                                          |
