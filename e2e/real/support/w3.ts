/**
 * Helpers de la ola W3 (M5 presupuesto + contrato, M6 pagos + promos) para los specs `e2e/real`.
 * Todo corre contra el stack e2e LOCAL del backend (puertos 3100/55432), nunca contra nubes.
 *
 * CONFIRMACION SIMULADA: el backend no tiene pasarela de pago (Stripe no se importa y nada escribe
 * `PaymentStatus.COMPLETED`). `markPaymentCompleted` escribe COMPLETED directo en la DB e2e con
 * `docker exec ... psql`. Solo sirve en el stack e2e local; el helper aborta si la conexion de
 * `.env.e2e` no apunta a localhost.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  expect,
  type APIRequestContext,
  type APIResponse,
  type Browser,
  type Page,
} from '@playwright/test';
import {
  backendFetch,
  loginUi,
  settle,
  setTheme,
  unwrap,
  type UserKey,
} from '../support';

export const be = (path: string) => `/api/backend/${path}`;

export const RUN = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e3)}`;

const CONTAINER = process.env.E2E_PG_CONTAINER ?? 'tekoapp-e2e-postgres';

interface PgCreds {
  user: string;
  db: string;
}

/** Usuario y base de `DATABASE_URL` de `<backend>/.env.e2e` (sin hardcodear credenciales). */
export function readPgCreds(): PgCreds {
  const dir = resolve(
    process.env.E2E_BACKEND_DIR ??
      resolve(process.cwd(), '..', 'TekoApp-Backend'),
  );
  const file = resolve(dir, '.env.e2e');
  if (!existsSync(file)) throw new Error(`No existe ${file}`);
  const line = readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .find((l) => l.startsWith('DATABASE_URL='));
  if (!line) throw new Error(`DATABASE_URL ausente en ${file}`);
  const url = new URL(
    line.slice('DATABASE_URL='.length).trim().replace(/^"|"$/g, ''),
  );
  if (!['localhost', '127.0.0.1'].includes(url.hostname))
    throw new Error(`DATABASE_URL no es local (${url.hostname}): se aborta`);
  if (/supabase|pooler/i.test(url.href))
    throw new Error('DATABASE_URL apunta a Supabase: se aborta');
  return { user: decodeURIComponent(url.username), db: url.pathname.slice(1) };
}

/** Ejecuta SQL en el Postgres del stack e2e (docker exec). Solo para simular lo que no tiene API. */
export function psql(sql: string): string {
  const { user, db } = readPgCreds();
  return execFileSync(
    'docker',
    ['exec', CONTAINER, 'psql', '-U', user, '-d', db, '-t', '-A', '-c', sql],
    { encoding: 'utf8' },
  ).trim();
}

/**
 * CONFIRMACION SIMULADA: no hay pasarela. Marca el pago como COMPLETED en la DB e2e local.
 * `referenceId` es el UUID publico del pago (`payments.reference_id`).
 */
export function markPaymentCompleted(referenceId: string): void {
  if (!/^[0-9a-f-]{36}$/i.test(referenceId))
    throw new Error(`referenceId invalido: ${referenceId}`);
  const out = psql(
    `UPDATE payments SET status='COMPLETED', processed_at=now(), paid_at=now() WHERE reference_id='${referenceId}' RETURNING status`,
  );
  expect(out, 'UPDATE payments -> COMPLETED').toContain('COMPLETED');
}

/** Respuesta JSON desenvuelta o undefined. */
export async function json<T = unknown>(
  res: APIResponse,
): Promise<T | undefined> {
  try {
    return await unwrap<T>(res);
  } catch {
    return undefined;
  }
}

export interface Svc {
  referenceId: string;
  status: string;
  title: string;
}

/** El cliente publica un servicio de Plomeria SIN tarifa por hora (el monto sale del presupuesto). */
export async function createServiceApi(
  client: APIRequestContext,
  title: string,
  extra: Record<string, unknown> = {},
): Promise<Svc> {
  const cats = (await json<{ referenceId: string; slug: string }[]>(
    await client.get(be('categories')),
  ))!;
  const types = (await json<{ id: number }[]>(
    await client.get(be('service-types')),
  ))!;
  const res = await client.post(be('services'), {
    data: {
      title,
      description: 'Servicio de prueba W3 (e2e)',
      categoryReferenceId: cats.find((x) => x.slug === 'plomeria')!.referenceId,
      serviceTypeId: types[0].id,
      address: 'Av. España 1234, Asunción',
      latitude: -25.2637,
      longitude: -57.5759,
      isUrgent: false,
      ...extra,
    },
  });
  expect(res.status(), 'crear servicio').toBe(201);
  return (await json<Svc>(res))!;
}

/** Pro: accept -> start -> complete por API (queda COMPLETED). */
export async function completeServiceApi(
  pro: APIRequestContext,
  ref: string,
): Promise<void> {
  for (const step of ['accept', 'start', 'complete']) {
    const res = await pro.post(be(`services/${ref}/${step}`));
    expect(res.status(), `${step} ${ref}`).toBe(201);
  }
}

/** referenceId del perfil profesional de la sesion (`professionalId` del POST /payments). */
export async function myProfessionalRef(
  pro: APIRequestContext,
): Promise<string> {
  const me = await json<{ referenceId: string }>(
    await pro.get(be('professionals/me')),
  );
  return me!.referenceId;
}

export function cancelCleanup(client: APIRequestContext, ref: string) {
  return client.delete(be(`services/${ref}`), {
    data: { reason: 'limpieza e2e' },
  });
}

export const lineItem = (
  description: string,
  quantity: number,
  unitPrice: number,
  itemType = 'MATERIAL',
) => ({ itemType, description, quantity, unitPrice });

export const budgetBody = () => ({
  options: [
    {
      label: 'Básico',
      description: 'Materiales económicos',
      estimatedHours: 2,
      lineItems: [
        lineItem('Caño PVC', 4, 15000),
        lineItem('Mano de obra', 1, 100000, 'LABOR'),
      ],
    },
    {
      label: 'Premium',
      estimatedHours: 3,
      lineItems: [
        lineItem('Caño termofusión', 4, 30000),
        lineItem('Mano de obra', 1, 150000, 'LABOR'),
      ],
    },
  ],
});

export const budgetPath = (serviceRef: string, requestRef: string) =>
  `services/${serviceRef}/requests/${requestRef}/budget-options`;

/** Contexto de navegador autenticado por la UI como `who` (tema claro, es-PY). */
export async function asRole(browser: Browser, who: UserKey): Promise<Page> {
  const ctx = await browser.newContext({ locale: 'es-PY' });
  const page = await ctx.newPage();
  await setTheme(page, 'light');
  await loginUi(page, who);
  return page;
}

/** El cliente solicita un servicio en `/solicitar` (categoria Plomeria del seed), por la UI. */
export async function solicitarUi(page: Page, title: string): Promise<void> {
  await page.goto('/solicitar');
  await settle(page);
  await page.getByLabel('Título').fill(title);
  await page
    .getByLabel('Descripción')
    .fill('Pérdida de agua en la cocina (e2e)');
  await page.getByLabel('Categoría').click();
  await page.getByRole('option', { name: 'Plomería' }).click();
  await page.getByLabel('Tipo de servicio').click();
  await page.getByRole('option').first().click();
  await page.getByLabel('Dirección').fill('Av. España 1234, Asunción');
  await page.getByRole('button', { name: 'Solicitar profesional' }).click();
  await expect(page).toHaveURL('/mis-servicios');
  await expect(page.getByRole('cell', { name: title })).toBeVisible();
}

/** referenceId de un servicio propio (del cliente logueado en `page`) por titulo. */
export async function serviceRefByTitle(
  page: Page,
  title: string,
): Promise<string> {
  const mine = await backendFetch(page, 'services/my-services?role=client');
  const ref = (
    JSON.parse(mine.text) as { data: { referenceId: string; title: string }[] }
  ).data.find((s) => s.title === title)?.referenceId;
  expect(ref, `referenceId de "${title}"`).toBeTruthy();
  return ref!;
}
