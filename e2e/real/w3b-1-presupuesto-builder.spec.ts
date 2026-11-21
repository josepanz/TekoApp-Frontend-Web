/**
 * Suite: W3b-1 Builder de presupuesto multi-opcion del profesional (UI) contra el backend REAL.
 * Casos: CP-WEB-BUD-201..203 (ver test/qa/casos/CP-BUD.md)
 * Tipo: e2e (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; fixtures cliente_a, pro_aprobado y admin.
 *   Cada servicio / material lleva sufijo unico por corrida. Ubicacion de la pantalla:
 *   `/pro/solicitudes/[serviceId]/presupuesto` (enlace "Presupuestar" en cada fila de Solicitudes).
 * Trazabilidad: plan maestro §8a pantalla 1; PUT budget-options solo del profesional autor; el
 *   total se recalcula server-side; DEF-BE-053 (el pro no puede listar sus propias ofertas).
 */
import { expect, test, type APIRequestContext } from '@playwright/test';
import {
  captureScreen,
  findRowAcrossPages,
  newBffContext,
  scanA11y,
  settle,
} from './support';
import {
  asRole,
  be,
  budgetPath,
  cancelCleanup,
  createServiceApi,
  json,
  RUN,
} from './support/w3';

let cliente: APIRequestContext;
let pro: APIRequestContext;
let admin: APIRequestContext;

test.beforeAll(async ({}, testInfo) => {
  const baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  pro = await newBffContext(baseURL, 'pro_aprobado');
  admin = await newBffContext(baseURL, 'admin');
});

interface Option {
  referenceId: string;
  label: string;
  totalPrice: number;
  lineItems: {
    description: string;
    subtotal: number;
    catalogItemReferenceId?: string | null;
  }[];
}

test.describe('W3b-1 Builder de presupuesto', () => {
  test('CP-WEB-BUD-201 el pro crea la oferta y arma un presupuesto de 2 opciones con catalogo; el cliente ve los totales', async ({
    browser,
  }) => {
    const title = `E2E W3B1 ${RUN} builder`;
    const svc = await createServiceApi(cliente, title);
    const catalogName = `Cemento ${RUN}`;
    const cats = (await json<{ id: number; slug: string }[]>(
      await cliente.get(be('categories')),
    ))!;
    const created = await admin.post(be('admin/material-catalog'), {
      data: {
        categoryId: cats.find((c) => c.slug === 'plomeria')!.id,
        name: catalogName,
        unit: 'bolsa',
        qualityTier: 'STANDARD',
        defaultPrice: 55000,
      },
    });
    expect(created.status(), 'alta de material de catalogo').toBe(201);

    const page = await asRole(browser, 'pro_aprobado');

    await test.step('desde Solicitudes, "Presupuestar" lleva a la oferta', async () => {
      await page.goto('/pro/solicitudes');
      await settle(page);
      const row = await findRowAcrossPages(page, title);
      await row.getByRole('button', { name: /Presupuestar/ }).click();
      await expect(page).toHaveURL(
        new RegExp(`/pro/solicitudes/${svc.referenceId}/presupuesto$`),
      );
      await expect(page.getByText('Primero, tu oferta')).toBeVisible();
      await captureScreen(page, 'pro-presupuesto-oferta');
      await scanA11y(page, 'pro-presupuesto-oferta');
      await page.getByLabel('Precio propuesto (opcional)').fill('90000');
      await page.getByLabel('Mensaje para el cliente').fill('Visito mañana');
      await page
        .getByRole('button', { name: 'Crear oferta y armar presupuesto' })
        .click();
      await expect(page).toHaveURL(/presupuesto\?request=[0-9a-f-]{36}$/);
    });

    await test.step('estado de validacion: guardar vacio muestra errores', async () => {
      await expect(
        page.getByRole('button', { name: 'Guardar presupuesto' }),
      ).toBeVisible();
      await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
      await expect(
        page.getByText('Este campo es obligatorio').first(),
      ).toBeVisible();
      await captureScreen(page, 'pro-presupuesto-validacion');
    });

    await test.step('arma Basico (2 renglones) y Premium (catalogo)', async () => {
      const o0 = page.getByTestId('budget-option-0');
      await o0.getByLabel('Nombre de la opción').fill('Básico');
      await o0.getByLabel('Horas estimadas').fill('2');
      const l00 = page.getByTestId('line-0-0');
      await l00.getByLabel('Detalle').fill('Caño PVC');
      await l00.getByLabel('Cantidad').fill('4');
      await l00.getByLabel('Precio unitario').fill('15000');
      await o0.getByRole('button', { name: 'Agregar renglón' }).click();
      const l01 = page.getByTestId('line-0-1');
      await l01.getByLabel('Tipo').click();
      await page.getByRole('option', { name: 'Mano de obra' }).click();
      await l01.getByLabel('Detalle').fill('Mano de obra');
      await l01.getByLabel('Precio unitario').fill('100000');
      // 4 x 15.000 + 1 x 100.000 = 160.000 (vista previa en PYG)
      await expect(o0).toContainText(/Gs\.?\s?160\.000/);

      await page.getByRole('button', { name: 'Agregar opción' }).click();
      const o1 = page.getByTestId('budget-option-1');
      await o1.getByLabel('Nombre de la opción').fill('Premium');
      await o1.getByRole('button', { name: 'Agregar del catálogo' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel('Buscar material').fill(catalogName);
      await dialog
        .getByRole('button', { name: `Agregar ${catalogName}` })
        .click();
      // El renglon vacio inicial de la opcion se completa tambien (queda 1 renglon + el de catalogo).
      await page
        .getByTestId('line-1-0')
        .getByLabel('Detalle')
        .fill('Instalación premium');
      await page
        .getByTestId('line-1-0')
        .getByLabel('Precio unitario')
        .fill('150000');
      await page.getByTestId('line-1-1').getByLabel('Cantidad').fill('2');
      // 150.000 + 2 x 55.000 = 260.000
      await expect(o1).toContainText(/Gs\.?\s?260\.000/);
      await captureScreen(page, 'pro-presupuesto-builder');
      await scanA11y(page, 'pro-presupuesto-builder');

      await page.getByRole('button', { name: 'Guardar presupuesto' }).click();
      await expect(page.getByText('Presupuesto guardado.')).toBeVisible();
    });

    await test.step('el cliente ve totales = suma de renglones y el catalogo enlazado', async () => {
      const reqs = (await json<{ data: { referenceId: string }[] }>(
        await cliente.get(be(`services/${svc.referenceId}/requests`)),
      ))!.data;
      const options = (await json<{ data: Option[] }>(
        await cliente.get(be(budgetPath(svc.referenceId, reqs[0].referenceId))),
      ))!.data;
      expect(options.map((o) => o.label).sort()).toEqual(['Básico', 'Premium']);
      const basico = options.find((o) => o.label === 'Básico')!;
      const premium = options.find((o) => o.label === 'Premium')!;
      expect(basico.totalPrice).toBe(160000);
      expect(premium.totalPrice).toBe(260000);
      expect(
        premium.lineItems.find((l) => l.description === catalogName)
          ?.catalogItemReferenceId,
      ).toBeTruthy();
    });

    await test.step('recargar conserva el presupuesto guardado', async () => {
      await page.reload();
      await settle(page);
      await expect(
        page.getByTestId('budget-option-1').getByLabel('Nombre de la opción'),
      ).toHaveValue('Premium');
      await expect(page.getByTestId('budget-option-0')).toContainText(
        /Gs\.?\s?160\.000/,
      );
    });

    await page.context().close();
    await cancelCleanup(cliente, svc.referenceId);
  });

  test('CP-WEB-BUD-202 ofertar dos veces sobre el mismo servicio muestra un mensaje claro; el limite de opciones deshabilita el boton', async ({
    browser,
  }) => {
    const title = `E2E W3B1 ${RUN} doble-oferta`;
    const svc = await createServiceApi(cliente, title);
    const first = await pro.post(be(`services/${svc.referenceId}/requests`), {
      data: { proposedPrice: 50000 },
    });
    expect(first.status()).toBe(201);

    const page = await asRole(browser, 'pro_aprobado');
    await page.goto(`/pro/solicitudes/${svc.referenceId}/presupuesto`);
    await settle(page);
    await page
      .getByRole('button', { name: 'Crear oferta y armar presupuesto' })
      .click();
    await expect(
      page.getByText(/Ya ofertaste sobre este servicio/),
    ).toBeVisible();
    await captureScreen(page, 'pro-presupuesto-oferta-duplicada');

    const offerRef = (await json<{ referenceId: string }>(first))!.referenceId;
    await page.goto(
      `/pro/solicitudes/${svc.referenceId}/presupuesto?request=${offerRef}`,
    );
    await settle(page);
    await page.getByRole('button', { name: 'Agregar opción' }).click();
    await page.getByRole('button', { name: 'Agregar opción' }).click();
    await expect(
      page.getByRole('button', { name: 'Agregar opción' }),
    ).toBeDisabled();
    await expect(page.getByText('Máximo de 3 opciones')).toBeVisible();
    await scanA11y(page, 'pro-presupuesto-limite');

    await page.context().close();
    await cancelCleanup(cliente, svc.referenceId);
  });

  test('CP-WEB-BUD-203 otro cliente no ve el builder ajeno: el PUT de un tercero se rechaza', async () => {
    const svc = await createServiceApi(cliente, `E2E W3B1 ${RUN} aislamiento`);
    const offer = await pro.post(be(`services/${svc.referenceId}/requests`), {
      data: { proposedPrice: 50000 },
    });
    const offerRef = (await json<{ referenceId: string }>(offer))!.referenceId;
    const put = await cliente.put(be(budgetPath(svc.referenceId, offerRef)), {
      data: {
        options: [
          {
            label: 'Hack',
            lineItems: [
              {
                itemType: 'OTHER',
                description: 'x',
                quantity: 1,
                unitPrice: 1,
              },
            ],
          },
        ],
      },
    });
    expect([403, 404]).toContain(put.status());
    await cancelCleanup(cliente, svc.referenceId);
  });
});

test.describe('W3b-1 Defectos de backend abiertos', () => {
  // DEF-BE-053 (media): el profesional que oferto no puede volver a encontrar su oferta. GET
  // /services/:id/requests solo lo ve el cliente dueno (el pro recibe 403) y ningun otro endpoint
  // lista las ofertas propias, asi que el `referenceId` de la oferta (necesario para el builder)
  // solo existe en la respuesta del POST. Repro: pro POST /services/:id/requests -> 201;
  // pro GET /services/:id/requests -> 403 (esperado: 200 con su propia oferta).
  test('CP-WEB-BUD-204 DEF-BE-053: el profesional puede listar su propia oferta de un servicio', async () => {
    test.fail(
      true,
      'DEF-BE-053: GET /services/:id/requests da 403 al pro autor',
    );
    const svc = await createServiceApi(cliente, `E2E W3B1 ${RUN} def053`);
    const offer = await pro.post(be(`services/${svc.referenceId}/requests`), {
      data: { proposedPrice: 50000 },
    });
    expect(offer.status()).toBe(201);
    const mine = await pro.get(be(`services/${svc.referenceId}/requests`));
    test.info().annotations.push({
      type: 'DEF-BE-053',
      description: `GET /services/:id/requests como pro -> ${mine.status()}`,
    });
    expect(mine.status()).toBe(200);
    await cancelCleanup(cliente, svc.referenceId);
  });
});
