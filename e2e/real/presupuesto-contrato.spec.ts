/**
 * Suite: M5 Presupuesto multi-opcion + Contrato firmado, flujos que cruzan roles (cliente <-> pro
 * <-> tercero <-> admin) contra el backend REAL de e2e. Un contexto de navegador / API por rol.
 * Casos: CP-WEB-BUD-101..103, CP-WEB-CTR-101..105 (ver test/qa/casos/CP-BUD.md y CP-CTR.md)
 * Tipo: e2e (+ a11y)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; fixtures cliente_a, cliente_b,
 *   pro_aprobado y admin. Cada servicio lleva un titulo unico por corrida.
 * HUECO DE PRODUCTO: la Web NO tiene pantallas de presupuesto (builder del pro, comparador del
 *   cliente) ni de contrato (ver, firmar, descargar PDF) para cliente ni profesional. Solo existe la
 *   cola de solo lectura `/admin/contracts`. Por eso esos pasos se cubren por el BFF `/api/backend/*`
 *   (la misma ruta que usaria la UI) y NO se inventan pantallas.
 * Trazabilidad: plan maestro M5; contrato W3 del backend (select de oferta no PENDING -> 409,
 *   contrato nace PENDING_CLIENT_SIGNATURE, firma secuencial, PDF antes de firmar -> 403,
 *   tercero 403, `:id` = referenceId).
 */
import {
  expect,
  test,
  type APIRequestContext,
  type Browser,
} from '@playwright/test';
import {
  findRowAcrossPages,
  newBffContext,
  scanA11y,
  settle,
  visit,
  captureScreen,
} from './support';
import {
  asRole,
  be,
  budgetBody,
  budgetPath,
  json,
  RUN,
  serviceRefByTitle,
  solicitarUi,
} from './support/w3';

interface Option {
  referenceId: string;
  label: string;
  totalPrice: number;
  isSelected: boolean;
  lineItems: { subtotal: number }[];
}
interface Contract {
  referenceId: string;
  status: string;
  viewerRole?: string;
  pdfAvailable: boolean;
}

let baseURL: string;
let cliente: APIRequestContext;
let clienteB: APIRequestContext;
let pro: APIRequestContext;
let admin: APIRequestContext;

test.beforeAll(async ({}, testInfo) => {
  baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  clienteB = await newBffContext(baseURL, 'cliente_b');
  pro = await newBffContext(baseURL, 'pro_aprobado');
  admin = await newBffContext(baseURL, 'admin');
});

/** El cliente solicita por la UI, el pro ofrece y carga el presupuesto multi-opcion (BFF). */
async function serviceWithBudget(browser: Browser, label: string) {
  const title = `E2E BUD ${RUN} ${label}`;
  const page = await asRole(browser, 'cliente_a');
  await solicitarUi(page, title);
  const ref = await serviceRefByTitle(page, title);
  const offerRes = await pro.post(be(`services/${ref}/requests`), {
    data: { proposedPrice: 80000, message: 'Presupuesto e2e' },
  });
  expect(offerRes.status(), 'oferta del pro').toBe(201);
  const offer = (await json<{ referenceId: string }>(offerRes))!;
  const put = await pro.put(be(budgetPath(ref, offer.referenceId)), {
    data: budgetBody(),
  });
  expect(put.status(), 'PUT presupuesto').toBe(200);
  return { title, ref, offerRef: offer.referenceId, page };
}

async function listOptions(
  who: APIRequestContext,
  ref: string,
  offerRef: string,
): Promise<Option[]> {
  const res = await who.get(be(budgetPath(ref, offerRef)));
  expect(res.status(), 'GET opciones').toBe(200);
  return (await json<{ data: Option[] }>(res))!.data;
}

async function contractFor(browser: Browser, label: string) {
  const s = await serviceWithBudget(browser, label);
  const options = await listOptions(cliente, s.ref, s.offerRef);
  const premium = options.find((o) => o.label === 'Premium')!;
  const sel = await cliente.patch(
    be(`${budgetPath(s.ref, s.offerRef)}/${premium.referenceId}/select`),
  );
  expect(sel.status(), 'elegir Premium').toBe(200);
  const gen = await cliente.post(
    be(`budget-options/${premium.referenceId}/generate-contract`),
  );
  expect(gen.status(), 'generar contrato').toBe(201);
  const contract = (await json<Contract>(gen))!;
  return { ...s, premium, contract };
}

const sign = (who: APIRequestContext, ref: string, fullName: string) =>
  who.post(be(`contracts/${ref}/sign`), { data: { fullName, accepted: true } });

function errorMessage(text: string): string {
  return (JSON.parse(text) as { error: { message: string } }).error.message;
}

test.describe('M5 Presupuesto', () => {
  test('CP-WEB-BUD-101 el pro arma un presupuesto multi-opcion y el cliente compara y elige', async ({
    browser,
  }) => {
    const s = await serviceWithBudget(browser, 'comparar');

    await test.step('el cliente compara: dos opciones con totales = suma de renglones', async () => {
      const options = await listOptions(cliente, s.ref, s.offerRef);
      expect(options.map((o) => o.label).sort()).toEqual(['Básico', 'Premium']);
      for (const o of options) {
        expect(o.totalPrice).toBe(
          o.lineItems.reduce((acc, l) => acc + l.subtotal, 0),
        );
        expect(o.isSelected).toBe(false);
      }
      expect(options.find((o) => o.label === 'Básico')!.totalPrice).toBe(
        160000,
      );
      expect(options.find((o) => o.label === 'Premium')!.totalPrice).toBe(
        270000,
      );
    });

    await test.step('el cliente elige Premium y queda marcada la elegida', async () => {
      const options = await listOptions(cliente, s.ref, s.offerRef);
      const premium = options.find((o) => o.label === 'Premium')!;
      const sel = await cliente.patch(
        be(`${budgetPath(s.ref, s.offerRef)}/${premium.referenceId}/select`),
      );
      expect(sel.status()).toBe(200);
      const after = await listOptions(cliente, s.ref, s.offerRef);
      expect(after.filter((o) => o.isSelected).map((o) => o.label)).toEqual([
        'Premium',
      ]);
    });

    await s.page.context().close();
  });

  test('CP-WEB-BUD-102 elegir de nuevo una oferta que ya no esta PENDING responde 409 claro', async ({
    browser,
  }) => {
    const s = await contractFor(browser, 'reelegir');
    const options = await listOptions(cliente, s.ref, s.offerRef);
    const basico = options.find((o) => o.label === 'Básico')!;
    const res = await cliente.patch(
      be(`${budgetPath(s.ref, s.offerRef)}/${basico.referenceId}/select`),
    );
    expect(res.status()).toBe(409);
    const text = await res.text();
    expect(text).not.toMatch(/Internal server error|stack/i);
    expect(errorMessage(text)).toMatch(/.{10,}/);
    // La opcion elegida sigue siendo Premium.
    const after = await listOptions(cliente, s.ref, s.offerRef);
    expect(after.filter((o) => o.isSelected).map((o) => o.label)).toEqual([
      'Premium',
    ]);
    await s.page.context().close();
  });

  test('CP-WEB-BUD-103 aislamiento: otro cliente no ve ni elige el presupuesto ajeno; el pro no elige', async ({
    browser,
  }) => {
    const s = await serviceWithBudget(browser, 'aislamiento');
    const options = await listOptions(cliente, s.ref, s.offerRef);
    const opt = options[0];

    const spy = await clienteB.get(be(budgetPath(s.ref, s.offerRef)));
    expect(spy.status()).toBe(403);
    expect(await spy.text()).not.toContain('Caño');
    const spySelect = await clienteB.patch(
      be(`${budgetPath(s.ref, s.offerRef)}/${opt.referenceId}/select`),
    );
    expect([403, 404]).toContain(spySelect.status());

    const proSelect = await pro.patch(
      be(`${budgetPath(s.ref, s.offerRef)}/${opt.referenceId}/select`),
    );
    expect([403, 404]).toContain(proSelect.status());

    // Limpieza: el dueno cancela el servicio.
    await cliente.delete(be(`services/${s.ref}`), {
      data: { reason: 'limpieza e2e' },
    });
    await s.page.context().close();
  });
});

test.describe('M5 Contrato', () => {
  test('CP-WEB-CTR-101 el contrato nace pendiente del cliente y la firma es secuencial cliente -> pro', async ({
    browser,
  }) => {
    const c = await contractFor(browser, 'firma');
    expect(c.contract.status).toBe('PENDING_CLIENT_SIGNATURE');
    expect(c.contract.pdfAvailable).toBe(false);

    await test.step('el pro intenta firmar primero: 409 con mensaje claro', async () => {
      const res = await sign(pro, c.contract.referenceId, 'Pro Aprobado');
      expect(res.status()).toBe(409);
      const msg = errorMessage(await res.text());
      expect(msg).toMatch(/todav[ií]a no te toca firmar|ya fue firmado/i);
      expect(msg).not.toMatch(/Error 409|Internal/);
      test.info().annotations.push({ type: 'mensaje-409', description: msg });
    });

    await test.step('el cliente firma: pasa a pendiente del profesional', async () => {
      const res = await sign(cliente, c.contract.referenceId, 'Cliente A');
      expect(res.status()).toBe(201);
      expect((await json<Contract>(res))!.status).toBe(
        'PENDING_PROFESSIONAL_SIGNATURE',
      );
    });

    await test.step('el cliente no puede firmar dos veces', async () => {
      const res = await sign(cliente, c.contract.referenceId, 'Cliente A');
      expect(res.status()).toBe(409);
    });

    await test.step('el pro firma: SIGNED, y cada rol lo ve con su viewerRole', async () => {
      const res = await sign(pro, c.contract.referenceId, 'Pro Aprobado');
      expect(res.status()).toBe(201);
      const asPro = (await json<Contract>(res))!;
      expect(asPro.status).toBe('SIGNED');
      expect(asPro.viewerRole).toBe('PROFESSIONAL');
      const asClient = (await json<Contract>(
        await cliente.get(be(`contracts/${c.contract.referenceId}`)),
      ))!;
      expect(asClient.status).toBe('SIGNED');
      expect(asClient.viewerRole).toBe('CLIENT');
      expect(asClient.pdfAvailable).toBe(true);
    });

    await c.page.context().close();
  });

  test('CP-WEB-CTR-102 el PDF antes de firmar es 403; firmado se descarga (application/pdf, %PDF)', async ({
    browser,
  }) => {
    const c = await contractFor(browser, 'pdf');
    const early = await cliente.get(
      be(`contracts/${c.contract.referenceId}/pdf`),
    );
    expect(early.status()).toBe(403);
    expect(await early.text()).toMatch(/no est[aá] firmado por ambas partes/i);

    expect(
      (await sign(cliente, c.contract.referenceId, 'Cliente A')).status(),
    ).toBe(201);
    expect(
      (await sign(pro, c.contract.referenceId, 'Pro Aprobado')).status(),
    ).toBe(201);

    const res = await cliente.get(
      be(`contracts/${c.contract.referenceId}/pdf`),
    );
    expect(res.status()).toBe(200);
    const url = (await json<{ url: string }>(res))!.url;
    expect(url).toMatch(/^https?:\/\/(localhost|127\.0\.0\.1):\d+\//);

    // La URL prefirmada (MinIO local) responde application/pdf con contenido.
    const file = await cliente.get(url);
    expect(file.status()).toBe(200);
    expect(file.headers()['content-type']).toContain('application/pdf');
    const bytes = await file.body();
    expect(bytes.length).toBeGreaterThan(1000);
    expect(bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');

    // Descarga real en el navegador del cliente (evento `download`, mismo mecanismo que un enlace).
    await c.page.goto('/mis-servicios');
    const download = c.page.waitForEvent('download');
    await c.page.evaluate((u) => {
      const a = document.createElement('a');
      a.href = u;
      a.download = 'contrato.pdf';
      document.body.appendChild(a);
      a.click();
    }, url);
    const dl = await download;
    expect(dl.suggestedFilename()).toMatch(/\.pdf$/);

    await c.page.context().close();
  });

  test('CP-WEB-CTR-103 un tercero no ve, firma ni descarga el contrato ajeno', async ({
    browser,
  }) => {
    const c = await contractFor(browser, 'tercero');
    await sign(cliente, c.contract.referenceId, 'Cliente A');
    await sign(pro, c.contract.referenceId, 'Pro Aprobado');
    const ref = c.contract.referenceId;

    for (const [label, res] of [
      ['GET', await clienteB.get(be(`contracts/${ref}`))],
      ['PDF', await clienteB.get(be(`contracts/${ref}/pdf`))],
      ['SIGN', await sign(clienteB, ref, 'Intruso')],
    ] as const) {
      expect(res.status(), label).toBe(403);
      const text = await res.text();
      expect(text, label).not.toContain(c.title);
      expect(text, label).not.toContain('Premium');
    }
    const mine = await json<{ data: { referenceId: string }[] }>(
      await clienteB.get(be('contracts')),
    );
    expect(mine!.data.map((x) => x.referenceId)).not.toContain(ref);
    await c.page.context().close();
  });

  test('CP-WEB-CTR-104 admin ve el contrato en /admin/contracts y puede filtrar por estado', async ({
    browser,
  }) => {
    const c = await contractFor(browser, 'admin');
    await sign(cliente, c.contract.referenceId, 'Cliente A');
    await sign(pro, c.contract.referenceId, 'Pro Aprobado');
    const adminPage = await asRole(browser, 'admin');

    await visit(adminPage, '/admin/contracts', 'admin-contracts');
    await expect(
      adminPage.getByRole('heading', { name: 'Contratos' }),
    ).toBeVisible();
    const row = await findRowAcrossPages(adminPage, c.ref.slice(0, 8));
    await expect(row).toContainText('Firmado');
    await expect(row).toContainText('Disponible');

    await adminPage.getByLabel('Estado').click();
    await adminPage
      .getByRole('option', { name: 'Falta firma del cliente' })
      .click();
    await settle(adminPage);
    await expect(
      adminPage.getByRole('row').filter({ hasText: 'Firmado' }),
    ).toHaveCount(0);
    await scanA11y(adminPage, 'admin-contracts-filtrado');

    await adminPage.context().close();
    await c.page.context().close();
  });

  test('CP-WEB-CTR-105 un cliente comun no accede a /admin/contracts ni a la cola de admin', async ({
    browser,
  }) => {
    const page = await asRole(browser, 'cliente_b');
    await page.goto('/admin/contracts');
    await captureScreen(page, 'admin-contracts');
    await settle(page);
    await expect(page.getByTestId('access-denied')).toBeVisible();
    await scanA11y(page, 'admin-contracts-sin-acceso');
    expect((await clienteB.get(be('admin/contracts'))).status()).toBe(403);
    expect(
      (await admin.get(be('admin/contracts?page=1&pageSize=5'))).status(),
    ).toBe(200);
    await page.context().close();
  });
});
