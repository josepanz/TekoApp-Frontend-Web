/**
 * Suite: W3b-6 Cupon en el pago (validar con serviceId, aplicar y mostrar el descuento) contra el backend REAL.
 * Casos: CP-WEB-PAY-221..226 (ver test/qa/casos/CP-PAY.md)
 * Tipo: e2e (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; el admin crea cupones unicos por corrida por API;
 *   servicio COMPLETED con contrato firmado (por API). Ubicacion: el bloque de cupon vive en
 *   `/mis-servicios/[id]/pagar`, arriba del boton de pagar.
 * Trazabilidad: plan maestro §8a pantalla 6; validate acepta `serviceId` y las reglas
 *   `applicableCategories` (slugs), `applicableServices` (referenceId del servicio) y `minimumAmount`;
 *   un cupon invalido responde 201 con `isValid:false` y el motivo en `message`.
 */
import { expect, test, type APIRequestContext } from '@playwright/test';
import { captureScreen, newBffContext, scanA11y, settle } from './support';
import { asRole, be, json, RUN } from './support/w3';
import { completedContractedServiceApi } from './support/w3b';

let cliente: APIRequestContext;
let pro: APIRequestContext;
let admin: APIRequestContext;

test.beforeAll(async ({}, testInfo) => {
  const baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  pro = await newBffContext(baseURL, 'pro_aprobado');
  admin = await newBffContext(baseURL, 'admin');
});

const day = 86_400_000;
const iso = (offsetDays: number) =>
  new Date(Date.now() + offsetDays * day).toISOString();

async function createPromo(
  code: string,
  extra: Record<string, unknown> = {},
  window: [number, number] = [-1, 30],
) {
  const res = await admin.post(be('promotions'), {
    data: {
      code,
      name: `Cupon ${code}`,
      type: 'PERCENTAGE',
      discountValue: 10,
      maxUsage: 100,
      maxUsagePerUser: 20,
      validFrom: iso(window[0]),
      validUntil: iso(window[1]),
      ...extra,
    },
  });
  expect(res.status(), `crear cupon ${code}`).toBe(201);
}

const codeOf = (suffix: string) => `W3B${suffix}${RUN}`.toUpperCase();

async function myPayment(serviceRef: string) {
  const all = (await json<
    { referenceId: string; serviceId: string; status: string; amount: number }[]
  >(await cliente.get(be('payments/me'))))!;
  return all.find((p) => p.serviceId === serviceRef);
}

const frame = (page: import('@playwright/test').Page) =>
  page.frameLocator('iframe[name="dinelcoCheckout"]');

test.describe('W3b-6 Cupon', () => {
  test('CP-WEB-PAY-221 el cliente valida, aplica un cupon y paga con el descuento', async ({
    browser,
  }) => {
    const code = codeOf('OK');
    await createPromo(code);
    const c = await completedContractedServiceApi(cliente, pro, 'cupon-ok');
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${c.ref}/pagar`);
    await settle(page);

    await test.step('validar muestra el descuento sin consumir el cupon', async () => {
      await page.getByLabel('Cupón de descuento').fill(code.toLowerCase());
      await page.getByRole('button', { name: 'Validar' }).click();
      await expect(
        page.getByText(
          new RegExp(`${code} es válido: te descuenta Gs\\.?\\s?27\\.000`),
        ),
      ).toBeVisible();
      await captureScreen(page, 'pagar-cupon-valido');
      await scanA11y(page, 'pagar-cupon-valido');
    });

    await test.step('aplicar muestra el descuento en el desglose y baja el total', async () => {
      await page.getByRole('button', { name: 'Aplicar cupón' }).click();
      await expect(page.getByTestId('coupon-applied')).toContainText(code);
      await expect(page.getByTestId('coupon-discount')).toContainText(
        /Descuento \(.+\)\s*−Gs\.?\s?27\.000/,
      );
      await expect(page.getByTestId('payment-breakdown')).toContainText(
        /Total a pagar\s*Gs\.?\s?243\.000/,
      );
      await captureScreen(page, 'pagar-cupon-aplicado');
      await scanA11y(page, 'pagar-cupon-aplicado');
    });

    await test.step('pagar crea el pago con el monto descontado y la pasarela cobra con la comision encima', async () => {
      await page
        .getByRole('button', { name: /Pagar Gs\.?\s?243\.000/ })
        .click();
      await expect(
        page.locator('iframe[name="dinelcoCheckout"]'),
      ).toBeVisible();
      // 243.000 + 5 % de comision = 255.150
      await expect(frame(page).getByText(/255150 PYG/)).toBeVisible();
      const payment = (await myPayment(c.ref))!;
      expect(payment.amount).toBe(243000);
      await frame(page).getByRole('button', { name: 'Aprobar' }).click();
      await expect(page.getByTestId('checkout-completed')).toBeVisible({
        timeout: 20_000,
      });
    });

    await page.context().close();
  });

  test('CP-WEB-PAY-222 un cupon vencido o inexistente muestra el motivo y no se puede aplicar', async ({
    browser,
  }) => {
    const expired = codeOf('EXP');
    await createPromo(expired, {}, [-10, -2]);
    const c = await completedContractedServiceApi(
      cliente,
      pro,
      'cupon-vencido',
    );
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${c.ref}/pagar`);
    await settle(page);

    for (const [label, code] of [
      ['vencido', expired],
      ['inexistente', `NOEXISTE${RUN}`.toUpperCase()],
    ] as const) {
      await page.getByLabel('Cupón de descuento').fill(code);
      await page.getByRole('button', { name: 'Validar' }).click();
      const alert = page
        .getByRole('alert')
        .filter({ hasText: /.{8,}/ })
        .first();
      await expect(alert).toBeVisible();
      const message = (await alert.innerText()).trim();
      expect(message).not.toMatch(/Error \d{3}|Internal/);
      test.info().annotations.push({
        type: `mensaje-cupon-${label}`,
        description: message,
      });
      await expect(
        page.getByRole('button', { name: 'Aplicar cupón' }),
      ).toHaveCount(0);
      if (label === 'vencido') {
        await captureScreen(page, 'pagar-cupon-invalido');
        await scanA11y(page, 'pagar-cupon-invalido');
      }
    }
    await expect(page.getByTestId('coupon-applied')).toHaveCount(0);
    await expect(page.getByTestId('payment-breakdown')).toContainText(
      /Total a pagar\s*Gs\.?\s?270\.000/,
    );
    await page.context().close();
  });

  test('CP-WEB-PAY-223 las reglas por categoria, por servicio y por monto minimo usan el serviceId', async ({
    browser,
  }) => {
    const c = await completedContractedServiceApi(cliente, pro, 'cupon-reglas');
    const otherCategory = codeOf('CAT');
    const otherService = codeOf('SRV');
    const rightService = codeOf('SOK');
    const minimum = codeOf('MIN');
    // El seed e2e solo trae Plomeria: se crea otra categoria (slug unico) para la regla.
    const slug = `electricidad-${RUN}`;
    const cat = await admin.post(be('categories'), {
      data: { name: `Electricidad ${RUN}`, slug },
    });
    expect(cat.status(), 'crear categoria').toBe(201);
    await createPromo(otherCategory, { applicableCategories: [slug] });
    await createPromo(otherService, {
      applicableServices: ['00000000-0000-4000-8000-000000000000'],
    });
    await createPromo(rightService, { applicableServices: [c.ref] });
    await createPromo(minimum, { minimumAmount: 500000 });

    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${c.ref}/pagar`);
    await settle(page);

    const validate = async (code: string) => {
      await page.getByLabel('Cupón de descuento').fill(code);
      await page.getByRole('button', { name: 'Validar' }).click();
    };

    for (const code of [otherCategory, otherService, minimum]) {
      await validate(code);
      const alert = page
        .getByRole('alert')
        .filter({ hasText: /.{8,}/ })
        .first();
      await expect(alert).toBeVisible();
      test.info().annotations.push({
        type: 'mensaje-regla',
        description: `${code}: ${(await alert.innerText()).trim()}`,
      });
      await expect(
        page.getByRole('button', { name: 'Aplicar cupón' }),
      ).toHaveCount(0);
    }
    await captureScreen(page, 'pagar-cupon-regla-incumplida');

    // El cupon restringido a ESTE servicio si valida: confirma que viaja el serviceId.
    await validate(rightService);
    await expect(
      page.getByText(new RegExp(`${rightService} es válido`)),
    ).toBeVisible();
    await page.context().close();
  });

  test('CP-WEB-PAY-224 con un pago PENDING previo no se ofrece cupon: el monto del pago es inmutable', async ({
    browser,
  }) => {
    const code = codeOf('PEN');
    await createPromo(code);
    const c = await completedContractedServiceApi(
      cliente,
      pro,
      'cupon-pendiente',
    );
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${c.ref}/pagar`);
    await settle(page);
    // Primer intento sin cupon: queda un pago PENDING de 270.000 y el usuario vuelve atras.
    await page.getByRole('button', { name: /Pagar Gs/ }).click();
    await expect(page.locator('iframe[name="dinelcoCheckout"]')).toBeVisible();
    const before = (await myPayment(c.ref))!;
    expect(before.amount).toBe(270000);

    await page.reload();
    await settle(page);
    await expect(page.getByTestId('coupon-locked')).toContainText(
      /ya tenés un pago pendiente/i,
    );
    await expect(page.getByTestId('coupon-box')).toHaveCount(0);
    await captureScreen(page, 'pagar-cupon-bloqueado-pendiente');
    await scanA11y(page, 'pagar-cupon-bloqueado-pendiente');

    // El backend lo confirma: el monto de un pago no se puede cambiar (409 PAYMENT_AMOUNT_IMMUTABLE).
    const put = await cliente.put(be(`payments/${before.referenceId}`), {
      data: { amount: 243000 },
    });
    expect(put.status()).toBe(409);
    expect(await put.text()).toContain('PAYMENT_AMOUNT_IMMUTABLE');
    await page.context().close();
  });

  test('CP-WEB-PAY-225 un cliente comun no puede crear ni editar cupones (solo usarlos)', async () => {
    const res = await cliente.post(be('promotions'), {
      data: {
        code: codeOf('HACK'),
        name: 'x',
        type: 'PERCENTAGE',
        discountValue: 99,
        validFrom: iso(-1),
        validUntil: iso(5),
      },
    });
    expect(res.status()).toBe(403);
  });
});

test.describe('W3b-6 Defectos de backend abiertos', () => {
  // DEF-BE-058 (alta): POST /payments confia en el `amount` que manda el cliente. Un servicio de
  // Gs. 270.000 se puede pagar con amount 1000 (201) sin cupon ni ninguna validacion contra
  // `service.finalAmount`. Repro: servicio COMPLETED con presupuesto de 270.000 -> POST /payments
  // {amount: 1000} -> 201 (esperado 400/409).
  test('CP-WEB-PAY-226 DEF-BE-058: el backend rechaza un pago por menos del monto acordado del servicio', async () => {
    test.fail(
      true,
      'DEF-BE-058: POST /payments acepta cualquier amount sin validar contra el servicio',
    );
    const c = await completedContractedServiceApi(cliente, pro, 'def058');
    const proRef = (await json<{ referenceId: string }>(
      await pro.get(be('professionals/me')),
    ))!.referenceId;
    const res = await cliente.post(be('payments'), {
      data: {
        serviceId: c.ref,
        professionalId: proRef,
        amount: 1000,
        currencyCode: 'PYG',
        paymentMethod: 'CREDIT_CARD',
        paymentProvider: 'DINELCO',
        isRecurring: false,
      },
    });
    test.info().annotations.push({
      type: 'DEF-BE-058',
      description: `POST /payments amount=1000 sobre un servicio de 270000 -> ${res.status()}`,
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });
});
