# CP-PAL — Paleta de búsqueda del panel

Especificación según `openspec/ecosystem/qa-doc-standard.md` §2. Precondiciones: unitarias con MSW;
e2e contra el fake-backend.

| ID             | Título                                             | Tipo     | Prioridad | Resultado esperado                                               | Automatizado en                                                  |
| -------------- | -------------------------------------------------- | -------- | --------- | ---------------------------------------------------------------- | ---------------------------------------------------------------- |
| CP-WEB-PAL-001 | Coincidencia sin acentos, por sinónimo y con orden | unitaria | P1        | Mejores coincidencias primero                                    | `match.test.ts`                                                  |
| CP-WEB-PAL-002 | Recientes: tope, sin duplicados, por usuario       | unitaria | P2        | Máximo 8; contenido corrupto se ignora                           | `recent.test.ts`                                                 |
| CP-WEB-PAL-003 | Atajo, flechas, Enter y Esc                        | unitaria | P1        | Foco en el combobox y de vuelta al botón                         | `global-search.test.tsx`                                         |
| CP-WEB-PAL-004 | Filtrado por permisos                              | unitaria | P1        | Sin pantallas, acciones ni consultas no permitidas               | `global-search.test.tsx`                                         |
| CP-WEB-PAL-005 | Acciones: tema, idioma, alta y cerrar sesión       | unitaria | P1        | Cada acción ejecuta su flujo                                     | `global-search.test.tsx`                                         |
| CP-WEB-PAL-006 | Datos: mínimo, espera, estados por grupo y detalle | unitaria | P1        | Un error no oculta el otro grupo; no se guardan datos personales | `global-search.test.tsx`                                         |
| CP-WEB-PAL-007 | Pantalla y recientes solo con teclado              | e2e      | P1        | Navega y aparece en Recientes                                    | `e2e/command-palette.spec.ts`                                    |
| CP-WEB-PAL-008 | Alta de categoría desde la paleta                  | e2e      | P1        | Formulario abierto con foco                                      | `e2e/command-palette.spec.ts`                                    |
| CP-WEB-PAL-009 | Búsqueda de usuario y detalle                      | e2e      | P1        | Abre `/admin/users/:id`                                          | `e2e/command-palette.spec.ts`                                    |
| CP-WEB-PAL-010 | Accesibilidad de la paleta abierta                 | e2e      | P2        | Sin violaciones de axe                                           | `e2e/command-palette.spec.ts`                                    |
| CP-WEB-PAL-011 | Parámetro `?create=1` como estado del diálogo      | unitaria | P1        | Abre, y al cerrar quita solo ese parámetro con `replace`         | `use-create-dialog.test.tsx`                                     |
| CP-WEB-PAL-012 | Alta de promoción, rol y notificación desde la URL | unitaria | P1        | Formulario abierto; sin parámetro, solo con su botón             | `new-*-button.test.tsx`                                          |
| CP-WEB-PAL-013 | Filtro de estado de reembolsos en la URL           | unitaria | P1        | Lee y escribe `?status=`; un valor desconocido se ignora         | `admin-refund-requests-table.test.tsx`, `global-search.test.tsx` |
| CP-WEB-PAL-014 | Altas y reembolsos pendientes desde la paleta      | e2e      | P1        | Abre el formulario o el listado filtrado y la URL queda limpia   | `e2e/command-palette.spec.ts`                                    |
