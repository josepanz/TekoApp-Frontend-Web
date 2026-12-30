# CP-ENUM — Anti enumeración de cuentas (Web)

Especificación según `openspec/ecosystem/qa-doc-standard.md` §2. Trazabilidad general: AUTH-1,
`openspec/specs/user-registration-and-account-recovery.md` ("sin enumeración de cuentas") y
`openspec/decisions.md`. Los casos del Backend están en su propio `CP-ENUM.md`.

## Unitarios y de componente

Precondiciones: Vitest + jsdom + MSW; sin backend. Pasos: los del test.

| ID              | Título                               | Prioridad | Resultado esperado                                                                   | Automatizado en                                       |
| --------------- | ------------------------------------ | --------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| CP-WEB-ENUM-001 | `register()` resuelve con el 202     | P0        | Resuelve sin datos de la cuenta                                                      | `src/features/auth/api.test.ts`                       |
| CP-WEB-ENUM-002 | Pedido de link con 202               | P0        | Resuelve                                                                             | `src/features/auth/api.test.ts`                       |
| CP-WEB-ENUM-003 | 400, 429 y 502 del pedido de link    | P0        | Se informan como error                                                               | `src/features/auth/api.test.ts`                       |
| CP-WEB-ENUM-004 | Credenciales inválidas en el login   | P0        | Texto único que menciona los correos de confirmación y de creación de contraseña     | `src/features/auth/components/login-form.test.tsx`    |
| CP-WEB-ENUM-005 | Registro de correo nuevo o existente | P0        | La misma confirmación "Revisá tu correo", que pide confirmar antes de iniciar sesión | `src/features/auth/components/register-form.test.tsx` |
| CP-WEB-ENUM-006 | Registro con 429                     | P1        | Error visible y el formulario sigue                                                  | `src/features/auth/components/register-form.test.tsx` |

## E2E contra el fake-backend

Precondiciones: `pnpm qa:e2e` (fake-backend + build de Next). Datos: correos ficticios.

| ID              | Título                 | Prioridad | Resultado esperado                | Automatizado en                   |
| --------------- | ---------------------- | --------- | --------------------------------- | --------------------------------- |
| CP-WEB-ENUM-010 | Login rechazado        | P0        | Texto único en `/login`           | `e2e/login.spec.ts`               |
| CP-WEB-ENUM-011 | Registro               | P0        | "Revisá tu correo" en `/register` | `e2e/account-enumeration.spec.ts` |
| CP-WEB-ENUM-012 | "Olvidé mi contraseña" | P0        | Confirmación neutra               | `e2e/account-enumeration.spec.ts` |

## E2E contra el backend real

Precondiciones: stack e2e del Backend (con MailHog). Datos: usuario nuevo por corrida.

| ID              | Título               | Prioridad | Resultado esperado                                                 | Automatizado en            |
| --------------- | -------------------- | --------- | ------------------------------------------------------------------ | -------------------------- |
| CP-WEB-ENUM-013 | Cuenta sin confirmar | P0        | Error genérico que pide confirmar el correo; tras confirmar, entra | `e2e/real/m1-auth.spec.ts` |
