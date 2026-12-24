# Multi-stage build — Next.js standalone output. Mismo estándar que TekoApp-Backend
# (node:22-alpine, USER node antes de CMD). Portable: el mismo build corre en Vercel/AWS también.

FROM node:22-alpine AS base
# Fijo a pnpm 10 (misma major que .github/workflows/pipeline.yml, pnpm/action-setup@v4
# version: 10) - sin esto, corepack resuelve "latest" y puede saltar a una major nueva
# con cambios de comportamiento no probados acá (ej. v11 volvio fatal el chequeo de
# build scripts no aprobados).
RUN corepack enable pnpm && corepack prepare pnpm@10.34.5 --activate

# ---- deps ----
FROM base AS deps
WORKDIR /app
# pnpm-workspace.yaml lleva overrides y allowBuilds: sin él, --frozen-lockfile falla.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---- builder ----
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm tokens:build && pnpm build

# ---- runner ----
# Imagen base limpia (sin corepack/pnpm) y sin npm/yarn: en runtime solo se ejecuta
# `node server.js`, y esas herramientas arrastran dependencias propias con CVEs (Trivy).
FROM node:22-alpine AS runner
RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
    /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001

COPY --from=builder /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3001
CMD ["node", "server.js"]
