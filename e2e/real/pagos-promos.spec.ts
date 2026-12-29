/**
 * Suite: M6 Pagos + Promos (cliente, profesional, admin) contra el backend REAL de e2e. Un contexto
 * de navegador / API por rol.
 * Casos: CP-WEB-PAY-101..111 (ver test/qa/casos/CP-PAY.md)
 * Tipo: e2e (+ a11y)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; fixtures cliente_a, cliente_b,
 *   pro_aprobado y admin. Cada servicio / codigo de promo lleva sufijo unico por corrida.
 * CONFIRMACION SIMULADA: el backend no tiene pasarela de pago (nada escribe
 *   `PaymentStatus.COMPLETED`). Donde el caso necesita un pago completado (propina, reembolso,
 *   disputa) se simula la confirmacion con `markPaymentCompleted` (UPDATE por `docker exec psql`
 *   solo en el stack e2e local). En cada caso aparece como "confirmacion simulada: no hay pasarela".
 * HUECOS DE PRODUCTO (la Web no los tiene, no se inventan pantallas): flujo de "pagar", gestion de
 *   metodos de pago, disputas (cliente y cola de staff) y aplicar un cupon desde el cliente. Esos
 *   pasos se cubren por el BFF `/api/backend/*` y se registran en el informe.
 * Trazabilidad: plan maestro M6; contrato W3 del backend (POST /payments 409/403/400 y un solo pago
 *   por (usuario, servicio), PUT /payments/:id solo pagador, refund de staff, GET tip solo
 *   dueno/staff, promociones solo admin:all, disputas withdraw y 409 de segunda activa).
 */
import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import {
  findRowAcrossPages,
  newBffContext,
  newBffContextWith,
  registerViaApi,
  scanA11y,
  settle,
  visit,
  captureScreen,
} from './support';
import {
  asRole,
  be,
  cancelCleanup,
  completeServiceApi,
  createServiceApi,
  json,
  markPaymentCompleted,
  myProfessionalRef,
  RUN,
} from './support/w3';

/** "Gs. 1.234.567": separador de miles con punto, sin decimales ni coma (es-PY, PYG). */
const PYG = /Gs\.?\s?\d{1,3}(\.\d{3})*(?![\d.,])/;
const PYG_ALL = new RegExp(PYG.source, 'g');

interface Payment {
  referenceId: string;
  transactionId: string;
  status: string;
  amount: number;
  totalAmount: number;
  serviceId: string;
  tip?: { amount: number; mode: string } | null;
  refundDetails?: { refundedAmount?: number } | null;
}

let baseURL: string;
let clienteA: APIRequestContext;
let clienteB: APIRequestContext;
let pro: APIRequestContext;
let admin: APIRequestContext;
let proRef: string;

test.beforeAll(async ({}, testInfo) => {
  baseURL = String(testInfo.project.use.baseURL);
  clienteA = await newBffContext(baseURL, 'cliente_a');
  clienteB = await newBffContext(baseURL, 'cliente_b');
  pro = await newBffContext(baseURL, 'pro_aprobado');
  admin = await newBffContext(baseURL, 'admin');
  proRef = await myProfessionalRef(pro);
});

const payBody = (serviceId: string, extra: Record<string, unknown> = {}) => ({
  serviceId,
  professionalId: proRef,
  amount: 100000,
  currencyCode: 'PYG',
  paymentMethod: 'CASH',
  paymentProvider: 'CASH',
  ...extra,
});

function errorMessage(text: string): string {
  return (JSON.parse(text) as { error: { message: string } }).error.message;
}

/** Servicio COMPLETED de `cliente_a` (el pro lo acepta, inicia y completa por API). */
async function completedService(label: string): Promise<string> {
  // DEF-BE-058: el backend calcula el monto del pago desde el precio acordado del servicio; sin
  // presupuesto ni tarifa hace falta `fixedPrice` (= el amount de `payBody`).
  const svc = await createServiceApi(clienteA, `E2E PAY ${RUN} ${label}`, {
    fixedPrice: 100000,
  });
  await completeServiceApi(pro, svc.referenceId);
  return svc.referenceId;
}

/** Pago de `cliente_a` sobre un servicio COMPLETED. `confirmed` simula la pasarela (COMPLETED). */
async function paymentOf(label: string, confirmed: boolean): Promise<Payment> {
  const serviceRef = await completedService(label);
  const res = await clienteA.post(be('payments'), {
    data: payBody(serviceRef),
  });
  expect(res.status(), 'POST /payments').toBe(201);
  const payment = (await json<Payment>(res))!;
  // CONFIRMACION SIMULADA: no hay pasarela.
  if (confirmed) markPaymentCompleted(payment.referenceId);
  return payment;
}

async function myPaymentRow(page: Page, p: Payment) {
  await page.goto('/mis-pagos');
  await captureScreen(page, 'mis-pagos');
  await settle(page);
  return findRowAcrossPages(page, p.transactionId);
}

test.describe('M6 Pagos', () => {
  test('CP-WEB-PAY-101 el cliente paga un servicio COMPLETED y lo ve en /mis-pagos; uno no completado da 409 claro', async ({
    browser,
  }) => {
    const cliente = await asRole(browser, 'cliente_a');

    await test.step('servicio NO completado: 409 con mensaje claro y sin pago', async () => {
      const pending = await createServiceApi(
        clienteA,
        `E2E PAY ${RUN} no-completado`,
      );
      const res = await clienteA.post(be('payments'), {
        data: payBody(pending.referenceId),
      });
      expect(res.status()).toBe(409);
      const msg = errorMessage(await res.text());
      expect(msg).toMatch(/servicio completado/i);
      expect(msg).not.toMatch(/Error 409|Internal/);
      test.info().annotations.push({ type: 'mensaje-409', description: msg });
      await cancelCleanup(clienteA, pending.referenceId);
    });

    const p = await paymentOf('pagar', false);

    await test.step('el pago aparece en /mis-pagos con estado Pendiente y monto en PYG', async () => {
      await visit(cliente, '/mis-pagos', 'mis-pagos');
      const row = await findRowAcrossPages(cliente, p.transactionId);
      await expect(row).toContainText('Pendiente');
      await expect(row).toContainText(PYG);
      await scanA11y(cliente, 'mis-pagos-con-pago');
    });

    await test.step('el profesional equivocado -> 400 y un tercero que no es dueno -> 403', async () => {
      const serviceRef = await completedService('pagar-validaciones');
      const other = await clienteB.post(be('payments'), {
        data: payBody(serviceRef),
      });
      expect(other.status()).toBe(403);
      const wrongPro = await clienteA.post(be('payments'), {
        data: payBody(serviceRef, {
          professionalId: '11111111-1111-4111-8111-111111111111',
        }),
      });
      expect([400, 404]).toContain(wrongPro.status());
    });

    await cliente.context().close();
  });

  test('CP-WEB-PAY-102 doble submit de "pagar" (doble click) crea un solo pago', async () => {
    const serviceRef = await completedService('doble-click');
    const [r1, r2, r3] = await Promise.all([
      clienteA.post(be('payments'), { data: payBody(serviceRef) }),
      clienteA.post(be('payments'), { data: payBody(serviceRef) }),
      clienteA.post(be('payments'), { data: payBody(serviceRef) }),
    ]);
    const statuses = [r1, r2, r3].map((r) => r.status()).sort();
    expect(statuses).toEqual([201, 400, 400]);
    const rejected = [r1, r2, r3].find((r) => r.status() === 400)!;
    expect(errorMessage(await rejected.text())).toMatch(/ya existe un pago/i);

    const mine = (await json<Payment[]>(
      await clienteA.get(be('payments/me')),
    ))!;
    const forService = mine.filter((x) => x.serviceId === serviceRef);
    expect(forService).toHaveLength(1);
  });

  test('CP-WEB-PAY-103 metodos de pago por BFF: alta, default unico, baja y no se borra el ultimo', async () => {
    const creds = await registerViaApi(baseURL, {
      firstName: 'Metodos',
      lastName: 'Pago',
    });
    const user = await newBffContextWith(baseURL, creds);
    const method = (name: string, extra: Record<string, unknown> = {}) => ({
      name,
      type: 'CREDIT_CARD',
      provider: 'STRIPE',
      details: {
        cardLast4: '4242',
        cardBrand: 'visa',
        cardExpMonth: 12,
        cardExpYear: 2099,
      },
      externalId: `pm_test_${name}_${RUN}`,
      ...extra,
    });
    interface Method {
      referenceId: string;
      isDefault: boolean;
    }
    const list = async () =>
      (await json<Method[]>(await user.get(be('payments/methods'))))!;

    const m1 = (await json<Method>(
      await user.post(be('payments/methods'), {
        data: method('visa1', { isDefault: true }),
      }),
    ))!;
    const m2 = (await json<Method>(
      await user.post(be('payments/methods'), { data: method('visa2') }),
    ))!;
    expect(await list()).toHaveLength(2);

    const setDefault = await user.put(
      be(`payments/methods/${m2.referenceId}`),
      {
        data: { isDefault: true },
      },
    );
    expect(setDefault.status()).toBe(200);
    const after = await list();
    expect(after.filter((m) => m.isDefault).map((m) => m.referenceId)).toEqual([
      m2.referenceId,
    ]);

    // Otro usuario no ve ni borra los metodos ajenos.
    const stranger = await clienteB.delete(
      be(`payments/methods/${m1.referenceId}`),
    );
    expect(stranger.status()).toBe(404);

    expect(
      (await user.delete(be(`payments/methods/${m1.referenceId}`))).status(),
    ).toBe(204);
    const last = await user.delete(be(`payments/methods/${m2.referenceId}`));
    expect(last.status()).toBe(400);
    expect(errorMessage(await last.text())).toMatch(/.{10,}/);
    expect(await list()).toHaveLength(1);
  });

  test('CP-WEB-PAY-104 un pago PENDING solo lo edita su pagador (PUT /payments/:id)', async () => {
    const p = await paymentOf('put', false);
    const intruso = await clienteB.put(be(`payments/${p.referenceId}`), {
      data: { description: 'hack' },
    });
    expect(intruso.status()).toBe(403);
    const dueno = await clienteA.put(be(`payments/${p.referenceId}`), {
      data: { description: 'nota del pagador e2e' },
    });
    expect(dueno.status()).toBe(200);
  });

  test('CP-WEB-PAY-105 propina PERCENTAGE y FREE desde el detalle del pago (confirmacion simulada: no hay pasarela)', async ({
    browser,
  }) => {
    const cliente = await asRole(browser, 'cliente_a');
    const pPct = await paymentOf('propina-pct', true);
    const pFree = await paymentOf('propina-free', true);

    await test.step('PERCENTAGE 10% sobre 100.000 -> propina de Gs. 10.000', async () => {
      await cliente.goto(`/mis-pagos/${pPct.referenceId}`);
      await settle(cliente);
      await scanA11y(cliente, 'mis-pagos-detalle');
      await expect(cliente.getByText('Completado').first()).toBeVisible();
      await cliente.getByRole('button', { name: 'Dejar propina' }).click();
      await cliente.getByRole('button', { name: '10%' }).click();
      await cliente.getByRole('button', { name: 'Confirmar propina' }).click();
      await expect(
        cliente.getByText('¡Gracias! Tu propina se registró correctamente.'),
      ).toBeVisible();
      await expect(cliente.getByText(/^Propina:/)).toContainText(
        /Gs\.?\s?10\.000$/,
      );
      // Ya hay propina: no se ofrece otra.
      await expect(
        cliente.getByRole('button', { name: 'Dejar propina' }),
      ).toHaveCount(0);
    });

    await test.step('FREE de Gs. 5.000 en otro pago', async () => {
      await cliente.goto(`/mis-pagos/${pFree.referenceId}`);
      await settle(cliente);
      await cliente.getByRole('button', { name: 'Dejar propina' }).click();
      await cliente.getByLabel('Monto libre').fill('5000');
      await cliente.getByRole('button', { name: 'Confirmar propina' }).click();
      await expect(cliente.getByText(/^Propina:/)).toContainText(
        /Gs\.?\s?5\.000$/,
      );
    });

    await test.step('el listado muestra el icono de propina con su monto; el API la guarda', async () => {
      const row = await myPaymentRow(cliente, pPct);
      await expect(
        row.getByRole('img', { name: /Propina: Gs\.?\s?10\.000/ }),
      ).toBeVisible();
      const got = (await json<Payment>(
        await clienteA.get(be(`payments/${pFree.referenceId}`)),
      ))!;
      expect(Number(got.tip?.amount)).toBe(5000);
      expect(got.tip?.mode).toBe('FREE');
    });

    await test.step('una segunda propina sobre el mismo pago se rechaza con mensaje', async () => {
      const again = await clienteA.post(
        be(`payments/${pPct.referenceId}/tip`),
        {
          data: { mode: 'PERCENTAGE', percentage: 15 },
        },
      );
      expect(again.status()).toBe(400);
      expect(errorMessage(await again.text())).toMatch(/.{10,}/);
    });

    await cliente.context().close();
  });

  test('CP-WEB-PAY-106 reembolso parcial y consecutivo desde /admin/payments/[id] (confirmacion simulada: no hay pasarela)', async ({
    browser,
  }) => {
    const p = await paymentOf('reembolso', true);
    const adminPage = await asRole(browser, 'admin');

    await adminPage.goto('/admin/payments');
    await captureScreen(adminPage, 'admin-payments');
    await settle(adminPage);
    await scanA11y(adminPage, 'admin-payments');
    const row = await findRowAcrossPages(adminPage, p.transactionId);
    await expect(row).toContainText('Completado');
    await expect(row).toContainText(PYG);

    await adminPage.goto(`/admin/payments/${p.referenceId}`);
    await settle(adminPage);
    await scanA11y(adminPage, 'admin-payments-detalle');
    await expect(
      adminPage.getByRole('button', { name: 'Reembolsar' }),
    ).toBeVisible();

    const refund = async (amount: number) => {
      await adminPage.getByRole('button', { name: 'Reembolsar' }).click();
      await adminPage.getByLabel('Monto a reembolsar').fill(String(amount));
      await adminPage
        .getByRole('button', { name: 'Confirmar reembolso' })
        .click();
    };

    await test.step('primer parcial de 20.000 -> Reembolso parcial', async () => {
      await refund(20000);
      // Un parcial no lo ejecuta la pasarela (Dinelco no hace reversas parciales): queda MANUAL.
      await expect(
        adminPage.getByText(/Reembolso registrado como manual/),
      ).toBeVisible();
      await expect(adminPage.getByText('Reembolso parcial')).toBeVisible();
    });

    await test.step('segundo parcial consecutivo de 30.000 acumula 50.000', async () => {
      await refund(30000);
      await expect
        .poll(
          async () =>
            Number(
              (
                await json<Payment>(
                  await admin.get(be(`payments/${p.referenceId}`)),
                )
              )?.refundDetails?.refundedAmount,
            ),
          { timeout: 10_000 },
        )
        .toBe(50000);
    });

    await test.step('reembolsar mas que el saldo muestra el motivo del backend, sin romper', async () => {
      await adminPage.reload();
      await settle(adminPage);
      await refund(99_000_000);
      const toast = adminPage.locator('[data-sonner-toast][data-type="error"]');
      await expect(toast).toBeVisible();
      const message = (await toast.innerText()).replace(/\s+/g, ' ');
      expect(message).not.toMatch(
        /Error 400|Ocurrió un error inesperado|No se pudo reembolsar el pago\. Intentá de nuevo\./,
      );
      test.info().annotations.push({
        type: 'mensaje-400',
        description: message,
      });
      const after = (await json<Payment>(
        await admin.get(be(`payments/${p.referenceId}`)),
      ))!;
      expect(Number(after.refundDetails?.refundedAmount)).toBe(50000);
    });

    await adminPage.context().close();
  });

  test('CP-WEB-PAY-107 disputa por BFF: abrir, segunda activa 409, retirar y volver a abrir (confirmacion simulada: no hay pasarela)', async () => {
    const p = await paymentOf('disputa', true);
    const open = (who: APIRequestContext = clienteA) =>
      who.post(be(`payments/${p.referenceId}/disputes`), {
        data: {
          reason: 'POOR_SERVICE_QUALITY',
          description: 'El trabajo quedó mal terminado (e2e)',
        },
      });

    const first = await open();
    expect(first.status()).toBe(201);
    const dispute = (await json<{ referenceId: string; status: string }>(
      first,
    ))!;
    expect(dispute.status).toBe('OPEN');

    const dup = await open();
    expect(dup.status()).toBe(409);
    expect(errorMessage(await dup.text())).toMatch(/disputa/i);

    expect((await open(clienteB)).status()).toBe(403);

    const withdrawPath = `payments/${p.referenceId}/disputes/${dispute.referenceId}/withdraw`;
    expect((await clienteB.post(be(withdrawPath))).status()).toBe(403);
    const wd = await clienteA.post(be(withdrawPath));
    expect(wd.status()).toBe(200);
    expect((await json<{ status: string }>(wd))!.status).toBe('WITHDRAWN');

    // Retirada la primera, se permite abrir otra.
    expect((await open()).status()).toBe(201);
  });

  test('CP-WEB-PAY-108 IDOR: cliente_b no abre por URL el pago de cliente_a ni opera sobre el', async ({
    browser,
  }) => {
    const p = await paymentOf('idor', true);
    const b = await asRole(browser, 'cliente_b');

    await test.step('el detalle por URL no muestra datos del pago ajeno', async () => {
      await b.goto(`/mis-pagos/${p.referenceId}`);
      await settle(b);
      await expect(
        b.getByRole('heading', { name: 'No tenés acceso a esta sección' }),
      ).toBeVisible();
      await expect(b.getByText(p.transactionId)).toHaveCount(0);
      await expect(
        b.getByRole('button', { name: 'Dejar propina' }),
      ).toHaveCount(0);
      await scanA11y(b, 'mis-pagos-detalle-ajeno');
    });

    await test.step('la ruta admin no se renderiza para un cliente', async () => {
      await b.goto(`/admin/payments/${p.referenceId}`);
      await settle(b);
      await expect(b.getByTestId('access-denied')).toBeVisible();
      await expect(b.getByText(p.transactionId)).toHaveCount(0);
    });

    await test.step('API: GET, tip, cancel, refund y disputa del pago ajeno -> 403/404', async () => {
      const ref = p.referenceId;
      const checks: [string, number[]][] = [];
      const record = async (label: string, res: { status(): number }) =>
        checks.push([label, [res.status()]]);
      await record('GET', await clienteB.get(be(`payments/${ref}`)));
      await record('GET tip', await clienteB.get(be(`payments/${ref}/tip`)));
      await record(
        'POST tip',
        await clienteB.post(be(`payments/${ref}/tip`), {
          data: { mode: 'FREE', amount: 1000 },
        }),
      );
      await record('cancel', await clienteB.post(be(`payments/${ref}/cancel`)));
      await record(
        'refund',
        await clienteB.post(be(`admin/payments/${ref}/refund`), {
          data: { amount: 1000, reason: 'customer_request' },
        }),
      );
      await record(
        'dispute',
        await clienteB.post(be(`payments/${ref}/disputes`), {
          data: { reason: 'OTHER', description: 'intento de IDOR e2e' },
        }),
      );
      for (const [label, [status]] of checks) {
        expect([403, 404], label).toContain(status);
      }
      const mine = (await json<Payment[]>(
        await clienteB.get(be('payments/me')),
      ))!;
      expect(mine.map((x) => x.referenceId)).not.toContain(ref);
    });

    await b.context().close();
  });

  test('CP-WEB-PAY-109 los montos se ven con formato PYG (miles con punto, sin decimales) en tablas y detalle', async ({
    browser,
  }) => {
    const p = await paymentOf('formato', true);
    const cliente = await asRole(browser, 'cliente_a');
    const adminPage = await asRole(browser, 'admin');

    const assertPyg = async (
      scope: ReturnType<Page['locator']>,
      label: string,
    ) => {
      const text = (await scope.innerText()).replace(/ /g, ' ');
      const montos = text.match(PYG_ALL) ?? [];
      expect(montos.length, `${label}: montos PYG`).toBeGreaterThan(0);
      // Nada de "Gs. 100000" (sin separador), de decimales ",00" ni de ".00" en montos.
      expect(text, label).not.toMatch(/Gs\.?\s?\d{4,}/);
      expect(text, label).not.toMatch(/Gs\.?\s?[\d.]+,\d/);
    };

    await test.step('cliente: tabla y detalle', async () => {
      const row = await myPaymentRow(cliente, p);
      await assertPyg(row, 'mis-pagos tabla');
      await cliente.goto(`/mis-pagos/${p.referenceId}`);
      await settle(cliente);
      await expect(cliente.getByText(/^Monto:/)).toBeVisible();
      await assertPyg(cliente.locator('main').last(), 'mis-pagos detalle');
      // El monto exacto: 100.000 en el campo Monto.
      await expect(cliente.getByText(/^Monto:/)).toContainText(
        /Gs\.?\s?100\.000$/,
      );
    });

    await test.step('admin: tabla y detalle (incluye comision, impuesto y neto)', async () => {
      await adminPage.goto('/admin/payments');
      await captureScreen(adminPage, 'admin-payments');
      await settle(adminPage);
      const row = await findRowAcrossPages(adminPage, p.transactionId);
      await assertPyg(row, 'admin tabla');
      await adminPage.goto(`/admin/payments/${p.referenceId}`);
      await settle(adminPage);
      await assertPyg(adminPage.locator('main').last(), 'admin detalle');
    });

    await cliente.context().close();
    await adminPage.context().close();
  });
});

test.describe('M6 Comision de plataforma', () => {
  // Antes DEF-BE-051 (comision aplicada como 500 %, test.fail): el backend ya la calcula bien (5 %),
  // asi que es un caso normal de regresion. Un pago de Gs. 100.000 deja platformFee 5.000 y neto 95.000.
  test('CP-WEB-PAY-112 la comision de plataforma no puede superar el monto ni dejar neto negativo', async () => {
    const p = await paymentOf('comision', false);
    const full = (await json<
      Payment & { platformFee: number; professionalNetAmount: number }
    >(await clienteA.get(be(`payments/${p.referenceId}`))))!;
    test.info().annotations.push({
      type: 'comision',
      description: `amount=${full.amount} platformFee=${full.platformFee} total=${full.totalAmount} neto=${full.professionalNetAmount}`,
    });
    expect(full.platformFee).toBeLessThanOrEqual(full.amount);
    expect(full.platformFee).toBe(full.amount * 0.05);
    expect(full.totalAmount).toBeLessThan(full.amount * 2);
    expect(full.professionalNetAmount).toBe(full.amount - full.platformFee);
    expect(full.professionalNetAmount).toBeGreaterThanOrEqual(0);
  });
});

test.describe('M6 Promos', () => {
  const day = 86_400_000;
  const dateInput = (offsetDays: number) =>
    new Date(Date.now() + offsetDays * day).toISOString().slice(0, 10);

  async function createPromoUi(
    page: Page,
    code: string,
    name: string,
    from: number,
    until: number,
  ) {
    await page.getByRole('button', { name: 'Nueva promoción' }).click();
    await page.getByLabel('Código').fill(code);
    await page.getByLabel('Nombre', { exact: true }).fill(name);
    await page.getByLabel('Valor del descuento').fill('10');
    await page.getByLabel('Vigente desde').fill(dateInput(from));
    await page.getByLabel('Vigente hasta').fill(dateInput(until));
    await page.getByRole('button', { name: 'Crear promoción' }).click();
  }

  test('CP-WEB-PAY-110 el admin crea, edita y desactiva una promo en /admin/promotions', async ({
    browser,
  }) => {
    const code = `W3UI${RUN}`.toUpperCase();
    const adminPage = await asRole(browser, 'admin');
    await visit(adminPage, '/admin/promotions', 'admin-promotions');

    await test.step('crear', async () => {
      await createPromoUi(adminPage, code, `Promo ${RUN}`, -1, 30);
      await expect(
        adminPage.getByText('Promoción creada correctamente.'),
      ).toBeVisible();
      const row = await findRowAcrossPages(adminPage, code);
      await expect(row).toContainText('Activa');
      await expect(row).toContainText('10%');
    });

    await test.step('editar el nombre', async () => {
      const row = await findRowAcrossPages(adminPage, code);
      await row.getByRole('button', { name: 'Editar' }).click();
      await adminPage
        .getByLabel('Nombre', { exact: true })
        .fill(`Editada ${RUN}`);
      await adminPage.getByRole('button', { name: 'Guardar cambios' }).click();
      await expect(
        adminPage.getByText('Promoción actualizada correctamente.'),
      ).toBeVisible();
      await expect(await findRowAcrossPages(adminPage, code)).toContainText(
        `Editada ${RUN}`,
      );
    });

    await test.step('detalle', async () => {
      const row = await findRowAcrossPages(adminPage, code);
      await row.getByRole('cell').first().click();
      await expect(adminPage).toHaveURL(/\/admin\/promotions\/[0-9a-f-]{36}$/);
      await expect(adminPage.getByText(`Editada ${RUN}`)).toBeVisible();
      await scanA11y(adminPage, 'admin-promotions-detalle');
      await adminPage
        .getByRole('button', { name: 'Volver a promociones' })
        .click();
      await settle(adminPage);
    });

    await test.step('un codigo repetido muestra el motivo del backend y no el generico', async () => {
      await createPromoUi(adminPage, code, 'Duplicada', -1, 30);
      const toast = adminPage.locator('[data-sonner-toast][data-type="error"]');
      await expect(toast).toBeVisible();
      const message = (await toast.innerText()).replace(/\s+/g, ' ');
      test.info().annotations.push({
        type: 'mensaje-codigo-repetido',
        description: message,
      });
      expect(message).not.toMatch(
        /No se pudo crear la promoción\. Intentá de nuevo\./,
      );
      await adminPage.keyboard.press('Escape');
    });

    await test.step('desactivar', async () => {
      await adminPage.reload();
      await settle(adminPage);
      const row = await findRowAcrossPages(adminPage, code);
      await row.getByRole('button', { name: 'Eliminar' }).click();
      await adminPage.getByRole('button', { name: 'Desactivar' }).click();
      await expect(
        adminPage.getByText('Promoción desactivada correctamente.'),
      ).toBeVisible();
      await expect(await findRowAcrossPages(adminPage, code)).toContainText(
        'Inactiva',
      );
      await scanA11y(adminPage, 'admin-promotions-desactivada');
    });

    await adminPage.context().close();
  });

  test('CP-WEB-PAY-111 el cliente aplica una promo valida y una vencida ve el error (BFF: la Web no tiene cupon del lado cliente)', async ({
    browser,
  }) => {
    const code = `W3OK${RUN}`.toUpperCase();
    const expired = `W3EXP${RUN}`.toUpperCase();
    const adminPage = await asRole(browser, 'admin');
    await adminPage.goto('/admin/promotions');
    await captureScreen(adminPage, 'admin-promotions');
    await settle(adminPage);

    // La promo vigente y la vencida se crean por la UI del admin (fechas en el pasado para la 2da).
    await createPromoUi(adminPage, code, 'Vigente e2e', -1, 30);
    await expect(
      adminPage.getByText('Promoción creada correctamente.'),
    ).toBeVisible();
    await createPromoUi(adminPage, expired, 'Vencida e2e', -10, -2);
    await expect(
      adminPage.getByText('Promoción creada correctamente.').last(),
    ).toBeVisible();

    await test.step('vigente: valida con el descuento correcto y aplica', async () => {
      const v = await clienteA.post(be('promotions/validate'), {
        data: { code, serviceAmount: 200000 },
      });
      expect(v.status()).toBe(201);
      const body = (await json<{
        isValid: boolean;
        discountAmount: number;
      }>(v))!;
      expect(body.isValid).toBe(true);
      expect(body.discountAmount).toBe(20000);
      const apply = await clienteA.post(be('promotions/apply'), {
        data: { promotionCode: code, serviceAmount: 200000 },
      });
      const applied = (await json<{
        success: boolean;
        discountAmount: number;
        finalAmount: number;
      }>(apply))!;
      expect(applied.success).toBe(true);
      expect(applied.discountAmount).toBe(20000);
      expect(applied.finalAmount).toBe(180000);
    });

    await test.step('vencida: no es valida y el mensaje es claro', async () => {
      const v = await clienteA.post(be('promotions/validate'), {
        data: { code: expired, serviceAmount: 200000 },
      });
      const body = (await json<{ isValid: boolean; message: string }>(v))!;
      expect(body.isValid).toBe(false);
      expect(body.message).toMatch(/no est[aá] activa o ha expirado/i);
      const apply = await clienteA.post(be('promotions/apply'), {
        data: { promotionCode: expired, serviceAmount: 200000 },
      });
      const applied = (await json<{
        success: boolean;
        discountAmount: number;
        finalAmount: number;
        message: string;
      }>(apply))!;
      expect(applied.success).toBe(false);
      expect(applied.discountAmount).toBe(0);
      expect(applied.finalAmount).toBe(200000);
      expect(applied.message).toMatch(/no est[aá] activa o ha expirado/i);
    });

    await test.step('un cliente no escribe promos: POST/PUT/DELETE -> 403', async () => {
      const list = (await json<{ id: string; code: string }[]>(
        await admin.get(be('promotions')),
      ))!;
      const promo = list.find((x) => x.code === code)!;
      expect(promo, 'promo en el listado de admin').toBeTruthy();
      expect(
        (
          await clienteA.post(be('admin/promotions'), {
            data: {
              code: `HACK${RUN}`.toUpperCase(),
              name: 'x',
              type: 'PERCENTAGE',
              discountValue: 99,
              validFrom: new Date().toISOString(),
              validUntil: new Date(Date.now() + day).toISOString(),
            },
          })
        ).status(),
      ).toBe(403);
      expect(
        (
          await clienteA.put(be(`admin/promotions/${promo.id}`), {
            data: { name: 'pwned' },
          })
        ).status(),
      ).toBe(403);
      expect(
        (await clienteA.delete(be(`admin/promotions/${promo.id}`))).status(),
      ).toBe(403);
    });

    await adminPage.context().close();
  });
});
