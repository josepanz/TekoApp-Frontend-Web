/**
 * Suite: W3b-7 Disputas (cliente: abrir, seguimiento, retirar; staff: tomar y resolver) y cola de
 * reembolsos manuales con confirmacion con nota, contra el backend REAL con la pasarela fake.
 * Casos: CP-WEB-PAY-231..235 y CP-WEB-PAY-236 (DEF-BE-060) (ver test/qa/casos/CP-PAY.md)
 * Tipo: e2e multi-rol (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; cliente_a, cliente_b, pro_aprobado y admin.
 *   El pago COMPLETED se prepara por API contra el fake. Ubicaciones: `/mis-pagos/[id]` (cliente),
 *   `/admin/disputes` y `/admin/payments/manual-refunds` (staff).
 * Trazabilidad: plan maestro §8a pantalla 7; una sola disputa activa por pago (409), retirar solo
 *   OPEN (409 tras tomarla), resolver con reembolso dispara reembolso MANUAL (Dinelco no hace
 *   parciales) y staff lo confirma con una nota; DEF-BE-060 (el swagger no documenta la cola manual).
 */
import { expect, test, type APIRequestContext } from '@playwright/test';
import {
  captureScreen,
  findRowAcrossPages,
  newBffContext,
  scanA11y,
  settle,
} from './support';
import { asRole, be, json } from './support/w3';
import { paidServiceApi } from './support/w3b';

let cliente: APIRequestContext;
let clienteB: APIRequestContext;
let pro: APIRequestContext;
let admin: APIRequestContext;

test.beforeAll(async ({}, testInfo) => {
  const baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  clienteB = await newBffContext(baseURL, 'cliente_b');
  pro = await newBffContext(baseURL, 'pro_aprobado');
  admin = await newBffContext(baseURL, 'admin');
});

interface DisputeApi {
  referenceId: string;
  status: string;
}

const disputesOf = async (paymentRef: string) =>
  (await json<{ data: DisputeApi[] }>(
    await cliente.get(be(`payments/${paymentRef}/disputes`)),
  ))!.data;

test.describe('W3b-7 Disputas', () => {
  test('CP-WEB-PAY-231 el cliente abre una disputa, la sigue y la retira; despues puede abrir otra', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'disputa-retirar');
    const page = await asRole(browser, 'cliente_a');

    await page.goto(`/mis-pagos/${p.paymentRef}`);
    await settle(page);
    await expect(
      page.getByText('No hay disputas sobre este pago'),
    ).toBeVisible();
    await captureScreen(page, 'mis-pagos-detalle-disputas-vacio');
    await scanA11y(page, 'mis-pagos-detalle-disputas-vacio');

    await test.step('abrir: la descripcion corta se rechaza y la valida se registra', async () => {
      await page.getByRole('button', { name: 'Abrir disputa' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel('¿Qué pasó?').fill('corto');
      await dialog.getByRole('button', { name: 'Abrir disputa' }).click();
      await expect(
        dialog.getByText('Contanos con al menos 10 caracteres'),
      ).toBeVisible();
      await captureScreen(page, 'mis-pagos-detalle-disputa-validacion');
      await scanA11y(page, 'mis-pagos-detalle-disputa-validacion');
      await dialog
        .getByLabel('¿Qué pasó?')
        .fill('El trabajo quedó incompleto y hay filtraciones');
      await dialog.getByRole('button', { name: 'Abrir disputa' }).click();
      await expect(page.getByTestId('dispute-OPEN')).toBeVisible();
      await expect(page.getByTestId('dispute-OPEN')).toContainText(
        'Mala calidad del servicio',
      );
      // Con una disputa activa ya no se ofrece abrir otra.
      await expect(
        page.getByRole('button', { name: 'Abrir disputa' }),
      ).toHaveCount(0);
      await captureScreen(page, 'mis-pagos-detalle-disputa-abierta');
      await scanA11y(page, 'mis-pagos-detalle-disputa-abierta');
    });

    await test.step('retirar pide confirmacion y deja la disputa WITHDRAWN', async () => {
      await page.getByRole('button', { name: 'Retirar disputa' }).click();
      await expect(page.getByText('¿Retirar la disputa?')).toBeVisible();
      await captureScreen(page, 'mis-pagos-detalle-disputa-retirar');
      await page.getByRole('button', { name: 'Sí, retirar' }).click();
      await expect(page.getByTestId('dispute-WITHDRAWN')).toBeVisible();
      expect((await disputesOf(p.paymentRef)).map((d) => d.status)).toEqual([
        'WITHDRAWN',
      ]);
    });

    await test.step('tras retirar se puede abrir otra', async () => {
      await expect(
        page.getByRole('button', { name: 'Abrir disputa' }),
      ).toBeVisible();
    });

    await page.context().close();
  });

  test('CP-WEB-PAY-232 staff toma y resuelve con reembolso parcial; el cliente ve el seguimiento y staff confirma el reembolso manual con nota', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'disputa-resolver');
    const open = await cliente.post(be(`payments/${p.paymentRef}/disputes`), {
      data: {
        reason: 'OVERCHARGE',
        description: 'Me cobraron de mas por el trabajo',
      },
    });
    expect(open.status()).toBe(201);
    const dispute = (await json<DisputeApi>(open))!;
    const prefix = p.paymentRef.slice(0, 8);

    const staff = await asRole(browser, 'admin');
    const client = await asRole(browser, 'cliente_a');

    await test.step('staff ve la disputa abierta en la cola y la toma', async () => {
      await staff.goto('/admin/disputes');
      await settle(staff);
      await captureScreen(staff, 'admin-disputas');
      await scanA11y(staff, 'admin-disputas');
      const row = await findRowAcrossPages(staff, prefix);
      await expect(row).toContainText('Abierta');
      await expect(row).toContainText('Cobro de más');
      await row.getByRole('button', { name: /Tomar la disputa/ }).click();
      await expect(
        (await findRowAcrossPages(staff, prefix)).getByText('En revisión'),
      ).toBeVisible();
    });

    await test.step('el cliente ve "En revisión" y ya no puede retirarla (409)', async () => {
      await client.goto(`/mis-pagos/${p.paymentRef}`);
      await settle(client);
      await expect(client.getByText(/En revisión por/)).toBeVisible();
      await expect(
        client.getByRole('button', { name: 'Retirar disputa' }),
      ).toHaveCount(0);
      await captureScreen(client, 'mis-pagos-detalle-disputa-en-revision');
      await scanA11y(client, 'mis-pagos-detalle-disputa-en-revision');
      const res = await cliente.post(
        be(`payments/${p.paymentRef}/disputes/${dispute.referenceId}/withdraw`),
      );
      expect(res.status()).toBe(409);
    });

    await test.step('staff resuelve: el monto no puede superar lo cobrado y el parcial se registra', async () => {
      await staff.reload();
      await settle(staff);
      const row = await findRowAcrossPages(staff, prefix);
      await row.getByRole('button', { name: /Resolver la disputa/ }).click();
      const dialog = staff.getByRole('dialog');
      await expect(
        dialog.getByText(/no puede superar lo cobrado/),
      ).toBeVisible();
      await dialog
        .getByLabel('Notas para el cliente')
        .fill('Reembolso parcial');
      await dialog.getByLabel('Monto a reembolsar').fill('99999999');
      await dialog.getByRole('button', { name: 'Resolver' }).click();
      await expect(
        dialog.getByText(/Ingresá un monto mayor a cero y que no supere/),
      ).toBeVisible();
      await captureScreen(staff, 'admin-disputas-resolver-validacion');
      await scanA11y(staff, 'admin-disputas-resolver-validacion');
      await dialog.getByLabel('Monto a reembolsar').fill('20000');
      await dialog
        .getByLabel('Notas para el cliente')
        .fill('Reembolso parcial por cobro de más');
      await dialog.getByRole('button', { name: 'Resolver' }).click();
      await expect(
        (await findRowAcrossPages(staff, prefix)).getByText('Resuelta'),
      ).toBeVisible();
    });

    await test.step('el cliente ve la resolucion con el monto reembolsado', async () => {
      await client.reload();
      await settle(client);
      const card = client.getByTestId('dispute-RESOLVED');
      await expect(card).toContainText('Reembolso parcial');
      await expect(card).toContainText(/Gs\.?\s?20\.000/);
      await captureScreen(client, 'mis-pagos-detalle-disputa-resuelta');
      await scanA11y(client, 'mis-pagos-detalle-disputa-resuelta');
    });

    await test.step('el reembolso quedo MANUAL y pendiente: aparece en la cola de reembolsos manuales', async () => {
      await staff.goto('/admin/payments/manual-refunds');
      await settle(staff);
      const row = await findRowAcrossPages(staff, prefix);
      await expect(row).toContainText(/Gs\.?\s?20\.000/);
      await expect(row).toContainText('Reembolso parcial por cobro de más');
      await captureScreen(staff, 'admin-reembolsos-manuales');
      await scanA11y(staff, 'admin-reembolsos-manuales');

      await row
        .getByRole('button', { name: /Confirmar la transferencia/ })
        .click();
      const dialog = staff.getByRole('dialog');
      await dialog.getByRole('button', { name: 'Confirmar' }).click();
      await expect(
        dialog.getByText('Escribí al menos 5 caracteres'),
      ).toBeVisible();
      await captureScreen(staff, 'admin-reembolsos-manuales-confirmar');
      await scanA11y(staff, 'admin-reembolsos-manuales-confirmar');
      await dialog
        .getByLabel('Nota de la transferencia')
        .fill(`SIPAP e2e ${prefix}`);
      await dialog.getByRole('button', { name: 'Confirmar' }).click();
      await expect(
        staff.getByText('Reembolso manual confirmado.'),
      ).toBeVisible();
      await expect(
        staff.getByRole('row').filter({ hasText: prefix }),
      ).toHaveCount(0);
    });

    await test.step('el pago queda PARTIAL_REFUNDED con el acumulado', async () => {
      const payment = (await json<{
        status: string;
        refundDetails?: { refundedAmount?: number };
      }>(await admin.get(be(`payments/${p.paymentRef}`))))!;
      expect(payment.status).toBe('PARTIAL_REFUNDED');
      expect(Number(payment.refundDetails?.refundedAmount)).toBe(20000);
    });

    await staff.context().close();
    await client.context().close();
  });

  test('CP-WEB-PAY-233 aislamiento: otro cliente no abre disputas ajenas ni entra a la cola de staff', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'disputa-aislamiento');
    const spy = await clienteB.post(be(`payments/${p.paymentRef}/disputes`), {
      data: { reason: 'FRAUD', description: 'Intento de disputa ajena' },
    });
    expect([403, 404]).toContain(spy.status());
    expect((await clienteB.get(be('admin/disputes'))).status()).toBe(403);
    expect(
      (
        await clienteB.get(be('admin/payments/refunds/pending-manual'))
      ).status(),
    ).toBe(403);

    const other = await asRole(browser, 'cliente_b');
    for (const path of ['/admin/disputes', '/admin/payments/manual-refunds']) {
      await other.goto(path);
      await settle(other);
      await expect(other.getByTestId('access-denied')).toBeVisible();
    }
    await captureScreen(other, 'admin-disputas-sin-acceso');
    await scanA11y(other, 'admin-disputas-sin-acceso');
    await other.context().close();
  });

  test('CP-WEB-PAY-234 un reembolso parcial desde el detalle admin queda como manual y se informa', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'refund-manual');
    const staff = await asRole(browser, 'admin');
    await staff.goto(`/admin/payments/${p.paymentRef}`);
    await settle(staff);
    await staff.getByRole('button', { name: 'Reembolsar' }).click();
    await staff.getByLabel('Monto a reembolsar').fill('10000');
    await staff.getByRole('button', { name: 'Confirmar reembolso' }).click();
    await expect(
      staff.getByText(/Reembolso registrado como manual/),
    ).toBeVisible();
    await staff.goto('/admin/payments/manual-refunds');
    await settle(staff);
    const row = await findRowAcrossPages(staff, p.paymentRef.slice(0, 8));
    await expect(row).toContainText(/Gs\.?\s?10\.000/);
    await staff.context().close();
  });

  test('CP-WEB-PAY-235 estados vacio y error de la cola de disputas y de reembolsos manuales', async ({
    browser,
  }) => {
    const staff = await asRole(browser, 'admin');
    await staff.route('**/api/backend/admin/disputes?*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [],
          pagination: { total: 0, page: 1, pageSize: 10, totalPages: 0 },
        }),
      }),
    );
    await staff.goto('/admin/disputes');
    await settle(staff);
    await expect(staff.getByText('No hay disputas en la cola')).toBeVisible();
    await captureScreen(staff, 'admin-disputas-vacio');
    await scanA11y(staff, 'admin-disputas-vacio');

    await staff.route(
      '**/api/backend/admin/payments/refunds/pending-manual',
      (route) =>
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Error interno' }),
        }),
    );
    await staff.goto('/admin/payments/manual-refunds');
    await settle(staff);
    await expect(
      staff.getByText('No se pudo cargar la cola de reembolsos manuales.'),
    ).toBeVisible({ timeout: 15_000 });
    await captureScreen(staff, 'admin-reembolsos-manuales-error');
    await scanA11y(staff, 'admin-reembolsos-manuales-error');
    await staff.context().close();
  });
});

test.describe('W3b-7 Defectos de backend abiertos', () => {
  // DEF-BE-060 (baja): el Swagger no documenta el cuerpo de los endpoints de la cola de reembolsos
  // manuales (`GET /admin/payments/refunds/pending-manual` declara 200 sin schema), asi que los tipos
  // generados no sirven y la Web tipa la respuesta a mano. Repro: leer `paths` del swagger-json de
  // esa ruta -> responses.200.content ausente (esperado: schema del arreglo de pendientes).
  test('CP-WEB-PAY-236 DEF-BE-060: el swagger documenta el schema de la respuesta de reembolsos manuales pendientes', async () => {
    test.fail(
      true,
      'DEF-BE-060: GET /admin/payments/refunds/pending-manual sin schema de respuesta en el swagger',
    );
    const res = await admin.get(
      'http://localhost:3100/tekoapp-backend/api/swagger-json',
    );
    const doc = (await res.json()) as {
      paths: Record<
        string,
        { get?: { responses?: Record<string, { content?: unknown }> } }
      >;
    };
    const path = Object.keys(doc.paths).find((k) =>
      k.endsWith('/admin/payments/refunds/pending-manual'),
    )!;
    const content = doc.paths[path].get?.responses?.['200']?.content;
    test.info().annotations.push({
      type: 'DEF-BE-060',
      description: `responses.200.content = ${JSON.stringify(content)}`,
    });
    expect(content).toBeTruthy();
  });
});
