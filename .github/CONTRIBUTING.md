# Cómo contribuir a TekoApp Frontend Web — guía paso a paso

> Repositorio propietario (ver [LICENSE](../LICENSE)). Las contribuciones son por invitación.
> Antes de empezar, leé [SECURITY.md](SECURITY.md) y el [código de conducta](CODE_OF_CONDUCT.md).

Esta guía es para alguien que va a tocar la web por primera vez. Va de lo general a lo concreto:
primero los conceptos, después recetas según el tamaño del cambio y al final qué verificar antes
del PR. Las reglas completas están en [`.agents/rules/`](../.agents/rules/), la marca en
[`BRANDING.md`](../BRANDING.md). Si esta guía y una regla se contradicen, gana la regla; avisá
para corregir la guía.

Contexto de producto (qué es TEKO, hacia dónde va y en qué estado está):
[`openspec/ecosystem/`](../openspec/ecosystem/README.md).

---

## 0. Los conceptos que hay que tener claros antes de tocar nada

### Una sola web, tres modos

Una cuenta puede ser cliente, profesional o admin, y la web tiene una zona para cada uno:

| Zona           | Rutas                                | Para quién                                 |
| -------------- | ------------------------------------ | ------------------------------------------ |
| Pública y auth | `src/app/(auth)`                     | login, registro, recuperación              |
| Cliente        | `src/app/(client)`, `src/app/perfil` | pedir servicios, presupuestos, pagos       |
| Profesional    | `src/app/pro`                        | solicitudes, ofertas, cartera, cobros      |
| Backoffice     | `src/app/admin`                      | catálogos, verificación, colas, reembolsos |

`src/proxy.ts` (el antiguo `middleware.ts` de Next 16) protege las rutas según la sesión.

### BFF: el navegador nunca habla con el backend

El navegador solo llama a la propia web en `/api/backend/[...path]`. Ese route handler agrega
el JWT (que vive en una cookie httpOnly) y el token de cliente de guardian, y reenvía al backend. Por
eso `BACKEND_API_URL`, `GUARDIAN_CLIENT_SECRET` y la clave pública son variables **server-only**
(sin `NEXT_PUBLIC_`): el navegador nunca debe verlas.

En el código siempre se usa `apiFetch` de [`src/core/api-client/client.ts`](../src/core/api-client/client.ts):
desenvuelve el envelope `{ success, data }` del backend, agrega `/v1` en un único punto y
convierte los errores en `ApiError` con el `code` del backend.

### Una feature = un dominio

```
src/features/<dominio>/
├── api.ts          # llamadas con apiFetch y tipos del backend
├── hooks.ts        # TanStack Query: queries, mutations, invalidación, toasts
├── schemas.ts      # zod para formularios
└── components/     # UI del dominio, con sus .test.tsx al lado
src/app/<zona>/<ruta>/page.tsx   # solo compone componentes de la feature
```

Ejemplo real y chico para copiar: métodos de pago
([`api.ts`](../src/features/payment-methods/api.ts),
[`hooks.ts`](../src/features/payment-methods/hooks.ts),
[`schemas.ts`](../src/features/payment-methods/schemas.ts),
[`components/`](../src/features/payment-methods/components/)).

Reglas: nada de `fetch` ni lógica de negocio en `app/`; nada de lógica en `components/ui/` (son
primitivos shadcn); sin barrel exports en `features/`; alias `@/*` en vez de `../../..`.

### Tipos del backend: generados, no escritos a mano

`src/core/api-client/types.generated.ts` sale del Swagger del backend con
`pnpm generate:api-types`. Los tipos de request y response se toman de ahí
(`components['schemas']['XxxResponseDTO']`). Si un endpoint está mal anotado en Swagger, se
corrige en el backend, no con un tipo inventado en la web.

### Server Components por defecto

Todo componente es de servidor salvo que necesite interacción o hooks; recién ahí lleva
`"use client"`. El dato del backend en el cliente siempre pasa por un hook de TanStack Query;
el estado de UI puro (sidebar, tema, filtros no persistidos) va en Zustand. En Next 16,
`cookies()`, `headers()`, `params` y `searchParams` son async.

### Errores, permisos y sesión

- **Errores:** el backend responde `{ success: false, error: { code, message, details } }`. La UI
  decide qué mostrar según `error.code` (por ejemplo `PAYMENT_AMOUNT_MISMATCH`), con textos
  propios en `messages/`; nunca compares strings del mensaje.
- **401** = sin sesión (ir al login). **403** = sin permiso (mostrarlo, nunca cerrar la sesión).
  **5xx o red** = error visible y reintentable, nunca "sesión vacía" en silencio. Ver
  [`auth.md`](../.agents/rules/auth.md).
- **Permisos:** las constantes de [`src/core/auth/permissions.ts`](../src/core/auth/permissions.ts)
  son espejo del enum del backend. Nunca un string literal. Si el backend agrega un permiso, se
  agrega acá a mano.
- La UI esconde lo que el usuario no puede hacer, pero **la seguridad la pone el backend**: nunca
  confíes en ocultar un botón.
- **Montos:** los calcula el backend. La web los muestra y, si el backend responde
  `PAYMENT_AMOUNT_MISMATCH`, refresca y muestra el monto correcto.

### Design system y accesibilidad

- Colores, radios y espaciados salen de los tokens (`src/design-system/tokens/`, compilados con
  `pnpm tokens:build`). **Nunca** `bg-[#...]` ni estilos inline con colores: usá `bg-primary`,
  `text-muted-foreground`, etc.
- Marca 80/20: `primary` (verde) domina; `accent` (teal) es un único punto de énfasis por vista.
- Todo se prueba en **claro y oscuro**.
- Contraste AA (4,5:1 en texto normal), foco de teclado visible, `aria-label` en botones de solo
  ícono. Ver [`accessibility.md`](../.agents/rules/accessibility.md) y
  [`design-system.md`](../.agents/rules/design-system.md).
- Componentes existentes antes que nuevos: `DataTable` (`src/components/data-table`),
  `EmptyState`, `Tabs`, diálogos y toasts (`sonner`) de `src/components/ui`. Antes de escribir un
  primitivo desde cero, fijate si existe en shadcn (`pnpm dlx shadcn@latest add <nombre>`).
- Los primitivos son de **Base UI**, no Radix: se compone con `render`, no con `asChild`. Un
  `Button` con `render={<Link …/>}` lleva `nativeButton={false}`.
- Todo componente nuevo en `components/ui/` o `components/layout/` lleva su story de Storybook
  (`pnpm storybook`).
- Ningún estado se comunica solo con color (un badge lleva texto) y en mobile los targets táctiles
  miden al menos 44×44 px.

### Textos

Todo texto visible va en `messages/es.json` y `messages/en.json` (next-intl), con la clave bajo
el namespace del dominio. Nada de strings sueltos en componentes. La voz del producto es
**"vos"** ("no tenés servicios asignados todavía"), también en los `aria-label`.

---

## 1. Ajuste menor: un texto, un estilo o una columna

1. Ubicá la feature en `src/features/<dominio>/components/`.
2. Un texto se cambia en `messages/es.json` y `messages/en.json` (las dos).
3. Un estilo se cambia con clases de tokens; verificalo en claro y oscuro.
4. Actualizá el `.test.tsx` del componente si cambió lo que ve el usuario.
5. Si cambió algo visible, corré la regresión visual (§5) y actualizá la baseline en el mismo
   commit.

## 2. Ajuste mediano: un campo nuevo en un formulario o una acción nueva

1. Confirmá que el backend ya expone el campo o el endpoint y regenerá los tipos:
   `pnpm generate:api-types` (con el backend levantado).
2. Agregá la función en `api.ts` usando el tipo generado.
3. Agregá la query o mutation en `hooks.ts`: invalidá las query keys afectadas en `onSuccess` y
   mostrá el error del backend en `onError`.
4. Si es un formulario, agregá el campo al schema de `schemas.ts` y al `useForm` con
   `zodResolver`.
5. Tests: el componente con Testing Library y `user-event`, y el handler de MSW en
   `src/test/msw/handlers/<dominio>.ts` (reutilizable, no inline por archivo). Ojo: MSW devuelve
   el DTO sin envelope a propósito; `apiFetch` soporta las dos formas.

## 3. Ajuste mayor: una pantalla nueva en un dominio existente

1. Creá el componente de la vista en `features/<dominio>/components/` (tabla con `DataTable`,
   estado vacío con `EmptyState`, carga con skeleton).
2. Creá `src/app/<zona>/<ruta>/page.tsx`, que solo compone ese componente.
3. Agregá la entrada al menú de la zona si corresponde, protegida por el permiso.
4. Cubrí los tres estados: cargando, vacío y error (incluido 403).
5. Agregá la pantalla al catálogo visual (`e2e/visual/`) y su e2e real si es un flujo de negocio.

## 4. Feature (dominio) nueva de cero

1. Generá el esqueleto: `pnpm generate:feature <nombre>` (o `--paginated` para listados con
   paginación del backend). Crea `api.ts`, `hooks.ts`, `schemas.ts` y una tabla con sus tests. Es
   un punto de partida editable: reemplazá los campos de ejemplo por los reales.
2. Tipos desde `types.generated.ts` (regenerados contra el backend que ya tiene los endpoints).
3. Permisos nuevos en `src/core/auth/permissions.ts`.
4. Textos bajo un namespace nuevo en `messages/es.json` y `messages/en.json`.
5. Páginas en `src/app/...` y entrada de menú.
6. Tests unitarios, visual y e2e real del flujo principal (§5).

## 5. Pruebas

### Unitarias e integración (Vitest + Testing Library + MSW)

- Cada componente, hook o util creado o modificado lleva su `.test.ts(x)` al lado.
- Se prueba lo que ve el usuario (texto, roles ARIA, disabled, loading), nunca detalles internos.
- Interacción con `@testing-library/user-event`; hooks de TanStack Query envueltos en el
  `QueryClientProvider` de `src/test/`.
- Nombres en español que describen el comportamiento; patrón AAA. Reglas en
  [`test.md`](../.agents/rules/test.md).

```bash
pnpm test              # todas
pnpm test:watch        # modo watch
pnpm test:coverage     # con cobertura
```

### e2e con fake-backend (lo que corre el CI)

`pnpm test:e2e` levanta `e2e/fake-backend/`, un servidor que simula las rutas necesarias. Sirve
para flujos rápidos y deterministas.

### Regresión visual (solo local)

```bash
pnpm test:visual          # compara contra las baselines (390 y 1440 px, claro y oscuro) + axe
pnpm test:visual:update   # actualiza baselines cuando el cambio visual es intencional
```

Un cambio visual intencional actualiza su baseline **en el mismo commit**. Las baselines son de
Windows; no las regeneres en otro sistema operativo.

### e2e real (contra el backend de verdad)

1. En `TekoApp-Backend`: `pnpm e2e:up`, `pnpm e2e:seed` y `pnpm e2e:serve` (backend en `:3100`
   con Postgres, Mongo, Redis, MinIO y MailHog en docker).
2. En la web: `pnpm test:e2e:real` (la web se sirve en `:3001`).

La pasarela es la **fake**: nunca se llama a Dinelco real. **Nunca** apuntes el e2e a Supabase ni
a ninguna base con datos reales.

### Documento QA (obligatorio en cada ejecución)

Toda corrida que se reporte lleva su documento en `test/qa/`, según
[`qa-doc-standard.md`](../openspec/ecosystem/qa-doc-standard.md): casos `CP-<MÓDULO>.md`,
informe generado con `pnpm qa:unit`, `pnpm qa:e2e` o `pnpm qa:e2e-real`, y el comentario de
trazabilidad al inicio de cada test nuevo o tocado.

## 6. Contrato con el backend

- La web consume el contrato; no lo define. Si necesitás un campo o endpoint que no existe, se
  pide en el backend (PR primero allá) y después se integra acá.
- Si el backend cambia un campo de forma incompatible, su PR enlaza el de la web y se mergea
  primero el backend.
- Antes de dar algo por terminado, probalo contra el backend real además de MSW: el fake-backend y
  los mocks no reproducen el envelope, el JWT real ni los errores reales.

## 7. Antes de abrir el PR

1. Rama desde `develop`: `feat/…`, `fix/…`, `docs/…`, `test/…` o `chore/…`. Nunca commits
   directos a `develop`, `qa` ni `master`.
2. Commits en Conventional Commits y en español (`commitlint` los valida). El pre-commit corre
   `check:types`, eslint y prettier sobre lo staged; el pre-push corre `pnpm build`.
3. Todo en cero, sin warnings:
   ```bash
   pnpm lint
   pnpm exec prettier --check "src/**/*.{ts,tsx,css}" "e2e/**/*.ts"
   pnpm check:types
   pnpm test
   pnpm build
   ```
4. Si cambió la UI: `pnpm test:visual` en verde y baselines actualizadas. Si cambió un flujo: e2e
   real e informe QA.
5. Sin secretos, tokens, datos personales ni capturas con datos reales en el diff.
6. PR contra `develop` con la [plantilla](pull_request_template.md). Se mergea con **squash** y
   el título define la versión: `feat:`/`refactor:` → minor; `fix:`/`perf:`/`docs:`/`ci:` →
   patch; `test:`/`chore:` no generan versión. Ramas, promociones y hotfixes:
   [`gitflow.md`](../openspec/ecosystem/gitflow.md).
7. Si depende de un cambio del backend, enlazá su PR.

## 8. GitHub Actions: interruptores

Variables del repo o de la organización (Settings → Secrets and variables → Actions → Variables).

| Variable                    | Efecto                                                              | Sin definir              |
| --------------------------- | ------------------------------------------------------------------- | ------------------------ |
| `ACTIONS_ENABLED`           | con `false` apaga todos los jobs                                    | encendido                |
| `ACTIONS_ON_PRIVATE`        | con `true` permite correr con el repo privado                       | en privado no corre nada |
| `SECURITY_SCAN_ENABLED`     | con `false` apaga los análisis de `security.yml`                    | encendido                |
| `SECURITY_SCHEDULE_ENABLED` | con `true` corre el análisis semanal programado                     | apagado                  |
| `RELEASE_ENABLED`           | con `false` apaga release y deploy                                  | encendido                |
| `DOCKER_ENABLED`            | con `false` apaga la validación, publicación y escaneo de la imagen | encendido                |

Las corridas programadas no informan la visibilidad del repo: dependen solo de las variables.
Con el plan Free, las variables y los secretos de organización no llegan a repos privados: cargarlos en el propio repo.
