// webServer de `playwright.real.config.ts`: levanta el build standalone de Next apuntando al
// backend REAL de e2e (TekoApp-Backend `pnpm e2e:serve`, puerto 3100).
//
// Setup de claves: las claves RSA del backend e2e se generan POR CORRIDA (no estan en `.env.e2e`).
// Este script lee el cliente de maquina del BFF que `pnpm e2e:up` crea en el guardian local
// (`<backend>/.e2e-state/guardian.json`) y pide la clave publica vigente a `GET /auth/public-key`;
// ambos viajan SOLO por variables de entorno al proceso de Next. Nada se escribe a disco ni se
// commitea.
import { spawn, spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openLog, teeChild } from '../qa/tee.mjs';
import { clientToken, readGuardianClient } from './guardian.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BACKEND_API_URL =
  process.env.E2E_BACKEND_API_URL ??
  'http://localhost:3100/tekoapp-backend/api';
const PORT = process.env.E2E_REAL_PORT ?? '3001';

async function fetchPublicKey(client) {
  const res = await fetch(`${BACKEND_API_URL}/v1/auth/public-key`, {
    headers: { Authorization: `Bearer ${await clientToken(client)}` },
  });
  if (!res.ok)
    throw new Error(
      `GET /auth/public-key respondio ${res.status}: ¿backend e2e arriba (pnpm e2e:serve)?`,
    );
  const body = await res.json();
  return (body.data ?? body).publicKeyPem;
}

const client = readGuardianClient();
const publicKey = await fetchPublicKey(client);

if (process.env.E2E_REAL_SKIP_BUILD !== '1') {
  const build = spawnSync('pnpm build', {
    shell: true,
    cwd: ROOT,
    stdio: 'inherit',
  });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

// stdout/stderr de Next: se muestran y, con `QA_LOGS_DIR` (lo define `qa:e2e-real`), se guardan en
// `<QA_LOGS_DIR>/next.log` para el resumen de logs del informe (openspec/ecosystem/qa-doc-standard.md §3.7).
const nextLog = openLog('next');
const server = spawn(process.execPath, ['.next/standalone/server.js'], {
  cwd: ROOT,
  stdio: ['ignore', 'pipe', 'pipe'],
  env: {
    ...process.env,
    PORT,
    HOSTNAME: '127.0.0.1',
    NODE_ENV: 'production',
    BACKEND_API_URL,
    GUARDIAN_ISSUER: client.issuer,
    GUARDIAN_CLIENT_ID: client.clientId,
    GUARDIAN_CLIENT_SECRET: client.clientSecret,
    BACKEND_JWT_PUBLIC_KEY: publicKey,
    BACKEND_SOCKET_URL: new URL(BACKEND_API_URL).origin,
    // Las imagenes presignadas salen del MinIO local (http): la CSP enforced debe permitir ese origen.
    CSP_EXTRA_IMG_SRC:
      process.env.CSP_EXTRA_IMG_SRC ??
      process.env.E2E_S3_ORIGIN ??
      'http://localhost:59000',
  },
});
teeChild(server, nextLog);
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => server.kill(sig));
}
server.on('exit', (code) => {
  nextLog?.end();
  process.exit(code ?? 0);
});
