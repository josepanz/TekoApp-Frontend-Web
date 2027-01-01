/**
 * Suite: W3b-8 Propina post-servicio (PERCENTAGE / FREE) y recibo del pago contra el backend REAL.
 * Casos: CP-WEB-PAY-241..244 (ver test/qa/casos/CP-PAY.md)
 * Tipo: e2e (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; cliente_a, cliente_b y pro_aprobado. El pago
 *   COMPLETED se prepara por API contra la pasarela fake. Ubicaciones: la tarjeta de propina vive en el
 *   hub `/mis-servicios/[id]` (post-servicio) y en el recibo `/mis-pagos/[id]/recibo`.
 * Trazabilidad: plan maestro §8a pantalla 8; una sola propina por pago y solo en pagos cobrados; la
 *   propina PERCENTAGE se calcula sobre el monto del servicio.
 */
import { expect, test, type APIRequestContext } from '@playwright/test';
import { captureScreen, newBffContext, scanA11y, settle } from './support';
import { asRole, be, json, myProfessionalRef } from './support/w3';
import { completedContractedServiceApi, paidServiceApi } from './support/w3b';

let cliente: APIRequestContext;
let clienteB: APIRequestContext;
let pro: APIRequestContext;

test.beforeAll(async ({}, testInfo) => {
  const baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  clienteB = await newBffContext(baseURL, 'cliente_b');
  pro = await newBffContext(baseURL, 'pro_aprobado');
});

interface TipApi {
  mode: string;
  percentage?: number | null;
  amount: number;
}

const tipOf = async (paymentRef: string) =>
  (await json<{ tip?: TipApi | null }>(
    await cliente.get(be(`payments/${paymentRef}`)),
  ))!.tip;

test.describe('W3b-8 Propina y recibo', () => {
  test('CP-WEB-PAY-241 propina PERCENTAGE desde el hub del servicio, con el monto calculado', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'propina-pct');
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${p.ref}`);
    await settle(page);

    const card = page.getByTestId('tip-card');
    await expect(card).toBeVisible();
    // Porcentajes sugeridos con el monto ya calculado sobre el servicio (270.000).
    await expect(
      card.getByRole('button', { name: /10% · Gs\.?\s?27\.000/ }),
    ).toBeVisible();
    await captureScreen(page, 'mis-servicios-detalle-propina');
    await scanA11y(page, 'mis-servicios-detalle-propina');

    await test.step('enviar sin elegir muestra el error y no registra nada', async () => {
      await card.getByRole('button', { name: 'Enviar propina' }).click();
      await expect(card.getByRole('alert')).toBeVisible();
      expect(await tipOf(p.paymentRef)).toBeFalsy();
    });

    await test.step('elegir 15 % y enviar registra la propina calculada por el backend', async () => {
      const chip = card.getByRole('button', { name: /15% · Gs\.?\s?40\.500/ });
      await chip.click();
      await expect(chip).toHaveAttribute('aria-pressed', 'true');
      await card.getByRole('button', { name: 'Enviar propina' }).click();
      await expect(page.getByTestId('tip-given')).toContainText(
        /Dejaste una propina de Gs\.?\s?40\.500/,
      );
      const tip = (await tipOf(p.paymentRef))!;
      expect(tip.mode).toBe('PERCENTAGE');
      expect(tip.percentage).toBe(15);
      expect(tip.amount).toBe(40500);
      await captureScreen(page, 'mis-servicios-detalle-propina-dada');
      await scanA11y(page, 'mis-servicios-detalle-propina-dada');
    });

    await test.step('una segunda propina sobre el mismo pago se rechaza con un mensaje claro', async () => {
      const second = await cliente.post(be(`payments/${p.paymentRef}/tip`), {
        data: { mode: 'FREE', amount: 1000 },
      });
      expect(second.status()).toBeGreaterThanOrEqual(400);
      expect(second.status()).toBeLessThan(500);
      expect(await second.text()).not.toMatch(/Internal server error/i);
    });

    await page.context().close();
  });

  test('CP-WEB-PAY-242 propina FREE y recibo imprimible con el desglose en PYG', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'propina-free');
    const page = await asRole(browser, 'cliente_a');
    // Cuenta las llamadas a window.print (en headless no abre dialogo).
    await page.addInitScript(() => {
      (window as unknown as { __prints: number }).__prints = 0;
      window.print = () => {
        (window as unknown as { __prints: number }).__prints += 1;
      };
    });

    await page.goto(`/mis-pagos/${p.paymentRef}`);
    await settle(page);
    await page.getByRole('button', { name: 'Ver recibo' }).click();
    await expect(page).toHaveURL(
      new RegExp(`/mis-pagos/${p.paymentRef}/recibo$`),
    );

    const receipt = page.getByTestId('receipt');
    await expect(receipt).toContainText(/Total pagado\s*Gs\.?\s?283\.500/);
    await expect(receipt).toContainText(
      /Comisión de la plataforma\s*Gs\.?\s?13\.500/,
    );
    await expect(receipt).toContainText(
      /Monto del servicio\s*Gs\.?\s?270\.000/,
    );
    await expect(receipt).toContainText('Tarjeta de crédito');
    // Datos de la operacion que devuelve la pasarela (numero de operacion y autorizacion).
    await expect(receipt).toContainText('Nº de operación');
    await expect(receipt).toContainText('Código de autorización');
    await captureScreen(page, 'mis-pagos-recibo');
    await scanA11y(page, 'mis-pagos-recibo');

    await test.step('monto libre: se valida y luego se registra', async () => {
      const card = page.getByTestId('tip-card');
      await card.getByLabel('Monto libre (Gs.)').fill('0');
      await card.getByRole('button', { name: 'Enviar propina' }).click();
      await expect(
        card.getByText('Ingresá un monto válido, mayor o igual a 1.'),
      ).toBeVisible();
      await captureScreen(page, 'mis-pagos-recibo-propina-error');
      await scanA11y(page, 'mis-pagos-recibo-propina-error');
      await card.getByLabel('Monto libre (Gs.)').fill('5000');
      await card.getByRole('button', { name: 'Enviar propina' }).click();
      await expect(page.getByTestId('tip-given')).toContainText(
        /Gs\.?\s?5\.000/,
      );
      await expect(receipt).toContainText(/Propina\s*Gs\.?\s?5\.000/);
      const tip = (await tipOf(p.paymentRef))!;
      expect(tip.mode).toBe('FREE');
      expect(tip.amount).toBe(5000);
      await captureScreen(page, 'mis-pagos-recibo-con-propina');
    });

    await page.getByRole('button', { name: 'Imprimir o guardar PDF' }).click();
    expect(
      await page.evaluate(
        () => (window as unknown as { __prints: number }).__prints,
      ),
    ).toBe(1);
    await page.context().close();
  });

  test('CP-WEB-PAY-243 un pago pendiente no tiene recibo ni propina; otro cliente no ve el recibo ajeno', async ({
    browser,
  }) => {
    const c = await completedContractedServiceApi(
      cliente,
      pro,
      'recibo-pendiente',
    );
    const proRef = await myProfessionalRef(pro);
    const pending = (await json<{ referenceId: string }>(
      await cliente.post(be('payments'), {
        data: {
          serviceId: c.ref,
          professionalId: proRef,
          amount: 270000,
          currencyCode: 'PYG',
          paymentMethod: 'CREDIT_CARD',
          paymentProvider: 'DINELCO',
          isRecurring: false,
        },
      }),
    ))!;

    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-pagos/${pending.referenceId}/recibo`);
    await settle(page);
    await expect(page.getByText('Todavía no hay recibo')).toBeVisible();
    await expect(page.getByTestId('tip-card')).toHaveCount(0);
    await captureScreen(page, 'mis-pagos-recibo-pendiente');
    await scanA11y(page, 'mis-pagos-recibo-pendiente');

    // El backend tampoco acepta propina sobre un pago sin cobrar.
    const tip = await cliente.post(be(`payments/${pending.referenceId}/tip`), {
      data: { mode: 'FREE', amount: 1000 },
    });
    expect(tip.status()).toBeGreaterThanOrEqual(400);
    expect(tip.status()).toBeLessThan(500);

    const other = await asRole(browser, 'cliente_b');
    await other.goto(`/mis-pagos/${pending.referenceId}/recibo`);
    await settle(other);
    await expect(other.getByText('No se pudo cargar el recibo.')).toBeVisible({
      timeout: 15_000,
    });
    await expect(other.getByTestId('receipt')).toHaveCount(0);
    await captureScreen(other, 'mis-pagos-recibo-ajeno');
    await scanA11y(other, 'mis-pagos-recibo-ajeno');
    expect([403, 404]).toContain(
      (await clienteB.get(be(`payments/${pending.referenceId}`))).status(),
    );

    await page.context().close();
    await other.context().close();
  });

  test('CP-WEB-PAY-244 la propina que llega por el hub tambien aparece en el detalle del pago', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'propina-detalle');
    expect(
      (
        await cliente.post(be(`payments/${p.paymentRef}/tip`), {
          data: { mode: 'PERCENTAGE', percentage: 10 },
        })
      ).status(),
    ).toBe(201);
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-pagos/${p.paymentRef}`);
    await settle(page);
    await expect(page.getByText(/Propina:\s*Gs\.?\s?27\.000/)).toBeVisible();
    // Con propina ya dada no se ofrece el dialogo de propina.
    await expect(
      page.getByRole('button', { name: 'Dejar propina' }),
    ).toHaveCount(0);
    await page.context().close();
  });
});
