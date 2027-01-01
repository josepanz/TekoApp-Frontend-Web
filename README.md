<div align="center">

# TekoApp テコ — Portal Web de Administración

![TekoApp Banner](public/brand/banner.png)

**El panel de control detrás de la conexión entre talento y necesidad.**

[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)](https://tanstack.com/query)

</div>

---

## Descripción

**TekoApp-Web** es el panel de administración desde el que el equipo de TekoApp gestiona todo el
ecosistema: usuarios y profesionales, solicitudes de servicio en curso, pagos, promociones,
calificaciones, roles/permisos y ubicaciones en tiempo real — la cabina de control de la
plataforma que conecta a las personas con los profesionales que necesitan.

No es un simple CRUD: es el **Backend-for-Frontend** de todo el ecosistema TekoApp. Next.js corre
del lado del servidor como una capa de seguridad propia — cifra credenciales, oculta secretos de
integración y nunca deja que el navegador le hable directo a la API — antes de mostrar un dashboard
rápido, con tema claro/oscuro nativo y pensado para que un desarrollador nuevo encuentre las cosas
sin perderse.

---

## El poder detrás del nombre "Teko"

El nombre de la plataforma fusiona dos conceptos culturales que definen su misión — la misma
historia que el backend, porque toda la marca (acá, en Flutter cuando llegue, y en cualquier
superficie futura) nace de un solo lugar:

| Idioma      | Escritura | Significado       | Simbolismo en este panel                                                                                                                                          |
| ----------- | --------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Guaraní** | Teko      | _"Vida / Estilo"_ | Cada pantalla de este portal existe para mejorar el día a día de alguien del otro lado — un cliente esperando un servicio, un profesional gestionando su trabajo. |
| **Japonés** | テコ      | _"Palanca"_       | El panel es la palanca operativa: con pocos clics, el equipo de TekoApp multiplica su capacidad de gestionar toda la plataforma.                                  |

---

## Visión, estado y planes del ecosistema

La documentación compartida por los tres repos vive en [`openspec/ecosystem/`](openspec/ecosystem/README.md) y es idéntica en todos:

- [Resumen ejecutivo (PDF)](openspec/ecosystem/teko-ecosystem-ejecutivo.pdf) y su fuente [`executive-summary.md`](openspec/ecosystem/executive-summary.md).
- [Documento completo (PDF)](openspec/ecosystem/teko-ecosystem-completo.pdf), con todos los documentos de `openspec/ecosystem/`.
- [Visión del ecosistema](openspec/ecosystem/vision.md) y [estado actual](openspec/ecosystem/current-state.md).
- [Plan maestro de pruebas E2E](openspec/ecosystem/e2e-master-plan.md), [estándar de documentación QA](openspec/ecosystem/qa-doc-standard.md) y [especificación del checkout Dinelco](openspec/ecosystem/dinelco-checkout-spec.md).

## Ecosistema de repositorios

| Componente                  | Repositorio                                                          | Stack                                     |
| --------------------------- | -------------------------------------------------------------------- | ----------------------------------------- |
| **Backend Core**            | [TekoApp-Backend](https://github.com/tekoapp/TekoApp-Backend)        | NestJS 10, Prisma, Mongoose, Redis, Sharp |
| **Mobile App**              | [TekoApp-Mobile](https://github.com/tekoapp/TekoApp-Frontend-Mobile) | Flutter 3, Riverpod, go_router, dio       |
| **Web Admin** _(este repo)_ | TekoApp-Web                                                          | Next.js 16, shadcn/ui, TanStack Query     |

---

## Identidad y diseño

<img src="public/brand/logo.png" alt="Logo de TekoApp" width="220" />

La marca vive en un único lugar — `src/design-system/tokens/tokens.json` (formato W3C Design
Tokens) — y de ahí se genera todo lo demás (`pnpm tokens:build`). Cuando arranque la etapa Flutter,
el mismo archivo alimenta también la app móvil, sin duplicar la definición de marca en ningún lado.

El manual de marca oficial (assets fuente: logo, banner y manual completo) vive en
[`brand/`](brand/) — es la referencia autoritativa para
cualquier duda de color/tipografía que no esté ya resuelta en los tokens.

**Rebrand 2026-08-02**: la paleta se realineó al manual de marca oficial (antes era una paleta
provisoria índigo/coral). Todos los valores están recalculados con contraste WCAG AA real, no solo
a ojo — ver `.agents/rules/accessibility.md` para el detalle de por qué cada shade es el que es.

| Elemento        | Definición                                           | Por qué                                                                                                                           |
| --------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Primario**    | Verde TekoApp `#28A745`                              | Color central del manual de marca — usado en el wordmark ("App" del logo) y en los CTA del banner oficial                         |
| **Acento**      | Teal TekoApp `#17BEBB`                               | Segundo color del manual — presente en la iconografía del logo, reservado a un único punto de énfasis por vista (regla 80/20)     |
| **Modo oscuro** | Navy TekoApp `#0D1B2A` exacto, nunca negro puro      | Es el navy real del manual de marca (antes una aproximación índigo) — permite capas/elevación reales en cards y modales           |
| **Tipografía**  | Poppins (única familia, Light/Regular/SemiBold/Bold) | Tipografía oficial del manual — antes Geist (cuerpo) + Sora (títulos), dos familias que el manual no contempla                    |
| **Componentes** | shadcn/ui sobre Base UI                              | El código de cada componente vive en el repo (no en `node_modules`) — cualquiera puede abrirlo y entenderlo, no es una caja negra |
| **Catálogo**    | Storybook                                            | La forma de encontrar qué componentes ya existen sin tener que leer código                                                        |

Ver `.agents/documentation/architecture.md` para el razonamiento completo, y
`.agents/rules/design-system.md` para las reglas de uso.

---

## Arquitectura

Next.js 16 (App Router) actúa como **BFF (Backend-for-Frontend)** frente a `TekoApp-Backend`: el
navegador nunca le habla directo a la API de NestJS. Todo pasa por un proxy autenticado que:

- cifra el password con RSA antes de loguear (nunca texto plano hacia el backend real),
- se identifica ante la API con un token `client_credentials` de guardian en las rutas previas a la sesión, sin exponerlo jamás al navegador,
- traduce entre las cookies httpOnly que usa el backend y el header `Authorization: Bearer` que sus rutas protegidas realmente esperan.

```
src/
├── app/                    # Routing y HTTP — Route Handlers del BFF (paralelo a api/* del backend)
│   ├── (auth)/login/
│   ├── (dashboard)/        # Overview, users, professionals, services, payments, promotions...
│   └── api/
│       ├── auth/           # login (cifra RSA), refresh, logout
│       ├── realtime/       # ticket de socket.io
│       └── backend/[...path]/  # proxy reverso genérico hacia TekoApp-Backend
├── features/                # Lógica + UI por dominio (paralelo a modules/* del backend)
├── components/{ui,layout}/  # Primitivos shadcn + AppShell/Sidebar/DataTable
├── design-system/tokens/    # Fuente de verdad de marca
├── core/{api-client,auth,config,stores}/
└── lib/                     # Utilidades puras
```

Mapeo completo del razonamiento (por qué Next.js, cómo se resuelve cada fricción de auth del
backend, riesgos conocidos a validar con el equipo de backend) en
`.agents/documentation/architecture.md`.

### Stack

| Capa               | Tecnología                                                                                           | Por qué                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Framework          | Next.js 16 (App Router), React 19, TS strict                                                         | Server Components + Route Handlers = el BFF de arriba           |
| UI                 | Tailwind CSS 4 + shadcn/ui (Base UI) + lucide-react                                                  | Componentes accesibles, código propio, no una dependencia opaca |
| Servidor de estado | TanStack Query                                                                                       | Cache/reintentos/invalidación sin el boilerplate de Redux       |
| Estado de UI       | Zustand                                                                                              | Sidebar, tema, filtros — sin sobre-ingeniería                   |
| Formularios        | React Hook Form + Zod                                                                                | Mismo espíritu schema-first que `class-validator` en el backend |
| Tipos de API       | `openapi-typescript` desde el Swagger del backend                                                    | Los DTOs nunca se escriben a mano ni se desincronizan           |
| Tests              | Vitest + Testing Library + MSW (unit) · Playwright (e2e)                                             | TDD para todo lo nuevo                                          |
| Mapas              | `@vis.gl/react-google-maps`                                                                          | Mismo proveedor que ya usa el backend                           |
| Realtime           | `socket.io-client`                                                                                   | Contra `LocationsGateway` del backend                           |
| CI/CD              | GitHub Actions (lint→test→build→docker→deploy) + semantic-release                                    | Mismo patrón que `TekoApp-Backend`                              |
| Deploy             | Docker (`output: 'standalone'`), self-hosted K3s/ArgoCD por ahora, portable a Vercel/AWS sin cambios | Sin vendor lock-in                                              |

---

## Instalación y desarrollo local

**Requisitos:** Node.js 22+, pnpm 10+, y `TekoApp-Backend` corriendo (ver su propio README).

```bash
git clone https://github.com/tekoapp/TekoApp-Frontend-Web.git
cd TekoApp-Frontend-Web
pnpm install

cp .env.example .env.local
# completar BACKEND_API_URL, GUARDIAN_ISSUER/CLIENT_ID/CLIENT_SECRET, BACKEND_JWT_PUBLIC_KEY, etc.
# (ver .env.example — cada variable tiene su explicación)

pnpm tokens:build          # genera theme.generated.css desde tokens.json
pnpm dev                    # http://localhost:3001
```

### Variables del servidor para producción

- `GUARDIAN_ISSUER`, `GUARDIAN_CLIENT_ID`, `GUARDIAN_CLIENT_SECRET` (obligatorias): cliente de máquina con el
  que el BFF se identifica ante el backend (audiencia `urn:tekoapp:api`, scopes `tekoapp:auth.public` y
  `tekoapp:ip.forward`; el `client_id` debe estar en `TRUSTED_CLIENT_IDS` del backend). Con el emisor caído,
  las pantallas previas a la sesión responden 503.
- La IP del navegador se informa al backend con ese mismo token. Requiere que el proxy de entrada (Vercel,
  ingress) pise `x-forwarded-for`.
- `CAPTCHA_FRAME_ORIGIN` (opcional): origen https del servidor de captcha; la CSP lo agrega a
  `frame-src`. Debe coincidir con el `issuer` que informa el backend: vacío o distinto, el widget no se
  muestra (`openspec/specs/auth-captcha.md`). El modo y la sitekey los informa el backend;
  `CAPTCHA_CONFIG_TTL_MS` ajusta su caché.
- `CAPTCHA_PROVIDER_ORIGINS` (opcional): orígenes https del proveedor externo, separados por comas, para el
  modo `providerRender: "host"` de guardian (el proveedor se dibuja en la página de la Web). Vacío:
  `https://challenges.cloudflare.com` (Turnstile). La CSP los agrega a `script-src` y `frame-src` solo con
  `CAPTCHA_FRAME_ORIGIN` válido. reCAPTCHA necesita `https://www.google.com,https://www.gstatic.com`;
  hCaptcha no está soportado (pide además `style-src`, `connect-src` y comodines).
- `PAYMENT_GATEWAY_ORIGINS`: orígenes de la pasarela, separados por comas, que la CSP permite en el
  iframe y el form POST del checkout. **Sin esta variable el checkout de una pasarela externa se
  bloquea.** Si el flujo (por ejemplo 3-D Secure) navega el iframe a otro dominio, agregarlo también.

### Comandos útiles

```bash
pnpm lint                  # ESLint + auto-fix
pnpm check:types           # tsc --noEmit
pnpm test                  # Vitest (unit/integración)
pnpm test:e2e              # Playwright
pnpm tokens:build           # regenerar CSS de marca desde tokens.json
pnpm generate:api-types     # regenerar tipos desde el Swagger del backend
pnpm build && pnpm start    # producción local
```

### Docker

```bash
docker build -t tekoapp-frontend-web:latest .
docker run -p 3001:3001 --env-file .env tekoapp-frontend-web:latest
```

---

## Contribuir

1. Fork del repositorio.
2. Rama: `git checkout -b feature/nueva-feature`.
3. `pnpm lint && pnpm check:types && pnpm test` en verde antes de abrir el PR.
4. Commits siguiendo Conventional Commits: `git commit -m 'feat: descripción'`.
5. Pull Request describiendo el cambio y su motivación.

> Todo el código fuertemente tipado — no se aceptan PRs con `any` ni sin test para lógica nueva.
> Ver `.agents/AGENTS.md` para las reglas completas del proyecto.

---

## Contacto

**José Panza** — CEO/CTO, Tech Lead, Architect & Senior Staff Engineer

- 𝕏 (Twitter): [@PanzerPy](https://twitter.com/PanzerPy)
- Email: josepanza1@gmail.com

✨ _"Conectando talento con necesidad, donde sea, cuando sea."_

## Licencia

Software propietario. © 2026 José Panza. Todos los derechos reservados; ver [LICENSE](LICENSE). Para contribuir: [`.github/CONTRIBUTING.md`](.github/CONTRIBUTING.md). Seguridad: [`.github/SECURITY.md`](.github/SECURITY.md).
