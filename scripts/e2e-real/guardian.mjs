// Cliente de maquina del BFF en el guardian local del e2e del backend (`pnpm e2e:up`).
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export function readGuardianClient() {
  const issuer = process.env.E2E_GUARDIAN_ISSUER ?? 'http://localhost:58090';
  const { E2E_GUARDIAN_CLIENT_ID: id, E2E_GUARDIAN_CLIENT_SECRET: secret } =
    process.env;
  if (id && secret) return { issuer, clientId: id, clientSecret: secret };

  const dir = resolve(
    process.env.E2E_BACKEND_DIR ?? resolve(ROOT, '..', 'TekoApp-Backend'),
  );
  const file = resolve(dir, '.e2e-state', 'guardian.json');
  if (!existsSync(file))
    throw new Error(
      `No existe ${file}: levantar el backend e2e (pnpm e2e:up) o definir E2E_GUARDIAN_CLIENT_ID y E2E_GUARDIAN_CLIENT_SECRET.`,
    );
  const bff = JSON.parse(readFileSync(file, 'utf8')).clients?.bff;
  if (!bff) throw new Error(`Cliente del BFF ausente en ${file}`);
  return { issuer, clientId: bff.clientId, clientSecret: bff.clientSecret };
}

export async function clientToken({ issuer, clientId, clientSecret }) {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const res = await fetch(`${issuer}/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      scope: 'tekoapp:auth.public tekoapp:ip.forward',
      audience: 'urn:tekoapp:api',
    }),
  });
  if (!res.ok) throw new Error(`guardian no emitio token: HTTP ${res.status}`);
  return (await res.json()).access_token;
}
