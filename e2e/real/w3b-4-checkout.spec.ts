/**
 * Suite: W3b-4 Pagar con el checkout embebido (iframe + postMessage + polling) contra el backend REAL
 * con PAYMENT_GATEWAY_PROVIDER=fake (el fake sirve `/payment-gateway/fake/embed` con Aprobar/Rechazar).
 * Casos: CP-WEB-GW-101..107 (ver test/qa/casos/CP-GW.md)
 * Tipo: e2e (+ a11y + captura)   Prioridad: P0
 * Precondiciones: stack e2e del Backend arriba y sembrado; Web servida en http://localhost:3001 (el
 *   `PAYMENT_GATEWAY_TARGET_ORIGIN` del `.env.e2e` del backend: de ahi sale `frame-ancestors` y el
 *   `targetOrigin` del postMessage del fake). Servicio COMPLETED con contrato firmado por API.
 *   Ubicacion: `/mis-servicios/[id]/pagar` (boton "Pagar servicio" del hub `/mis-servicios/[id]`).
 * Trazabilidad: plan maestro §8a pantalla 4; openspec/ecosystem/dinelco-checkout-spec.md (modo embebido): validar
 *   `event.origin`, el evento es solo UI, la confirmacion real es el polling de `/payments/:id/status`.
 */
import { expect, test, type APIRequestContext } from '@playwright/test';
import { captureScreen, newBffContext, scanA11y, settle } from './support';
import { asRole, be, json } from './support/w3';
import {
  completedContractedServiceApi,
  contractedServiceApi,
} from './support/w3b';

let cliente: APIRequestContext;
let clienteB: APIRequestContext;
let pro: APIRequestContext;

test.beforeAll(async ({}, testInfo) => {
  const baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  clienteB = await newBffContext(baseURL, 'cliente_b');
  pro = await newBffContext(baseURL, 'pro_aprobado');
});

interface PaymentApi {
  referenceId: string;
  serviceId: string;
  status: string;
  amount: number;
  paidAt?: string | null;
}

const myPayments = async () =>
  (await json<PaymentApi[]>(await cliente.get(be('payments/me'))))!;

const statusOf = async (id: string) =>
  (await json<{ status: string; paidAt?: string | null }>(
    await cliente.get(be(`payments/${id}/status`)),
  ))!;

const frame = (page: import('@playwright/test').Page) =>
  page.frameLocator('iframe[name="dinelcoCheckout"]');

test.describe('W3b-4 Checkout embebido', () => {
  test('CP-WEB-GW-101 el cliente paga con el iframe: Aprobar -> Procesando -> confirmado por polling', async ({
    browser,
  }) => {
    const c = await completedContractedServiceApi(cliente, pro, 'checkout-ok');
    const page = await asRole(browser, 'cliente_a');

    await test.step('el hub habilita el pago de un servicio completado', async () => {
      await page.goto(`/mis-servicios/${c.ref}`);
      await settle(page);
      await expect(page.getByTestId('service-payment-card')).toContainText(
        'Ya podés pagarlo',
      );
      await captureScreen(page, 'mis-servicios-detalle-pago-habilitado');
      await scanA11y(page, 'mis-servicios-detalle-pago-habilitado');
      await page.getByRole('button', { name: 'Pagar servicio' }).click();
      await expect(page).toHaveURL(
        new RegExp(`/mis-servicios/${c.ref}/pagar$`),
      );
    });

    await test.step('resumen del pago en PYG y boton de pagar', async () => {
      await expect(page.getByText(/Total a pagar/)).toBeVisible();
      await expect(
        page.getByRole('button', { name: /Pagar Gs\.?\s?270\.000/ }),
      ).toBeVisible();
      await captureScreen(page, 'pagar-resumen');
      await scanA11y(page, 'pagar-resumen');
    });

    let paymentId = '';
    await test.step('pagar abre el checkout embebido (iframe del fake) con un pago PENDING', async () => {
      await page
        .getByRole('button', { name: /Pagar Gs\.?\s?270\.000/ })
        .click();
      await expect(
        page.locator('iframe[name="dinelcoCheckout"]'),
      ).toBeVisible();
      await expect(
        frame(page).getByRole('button', { name: 'Aprobar' }),
      ).toBeVisible();
      // La pasarela cobra el total (monto + comision de plataforma 5 %): 270.000 + 13.500.
      await expect(frame(page).getByText(/283500 PYG/)).toBeVisible();
      await expect(page.getByTestId('payment-breakdown')).toContainText(
        /Comisión de la plataforma\s*Gs\.?\s?13\.500/,
      );
      await expect(page.getByTestId('payment-breakdown')).toContainText(
        /Total a pagar\s*Gs\.?\s?283\.500/,
      );
      const mine = (await myPayments()).filter((p) => p.serviceId === c.ref);
      expect(mine).toHaveLength(1);
      expect(mine[0].status).toBe('PENDING');
      paymentId = mine[0].referenceId;
      await captureScreen(page, 'pagar-checkout-iframe');
      await scanA11y(page, 'pagar-checkout-iframe');
    });

    await test.step('Aprobar emite payment.success: la UI pasa a Procesando y confirma por polling', async () => {
      const polled = page.waitForResponse(
        (r) => r.url().includes(`/payments/${paymentId}/status`),
        { timeout: 20_000 },
      );
      await frame(page).getByRole('button', { name: 'Aprobar' }).click();
      await polled;
      await expect(page.getByTestId('checkout-completed')).toBeVisible({
        timeout: 20_000,
      });
      await expect(page.getByText('¡Pago confirmado!')).toBeVisible();
      await captureScreen(page, 'pagar-confirmado');
      await scanA11y(page, 'pagar-confirmado');
      const final = await statusOf(paymentId);
      expect(final.status).toBe('COMPLETED');
      expect(final.paidAt).toBeTruthy();
    });

    await test.step('el recibo lleva al detalle del pago COMPLETED y el hub ya no ofrece pagar', async () => {
      await page.getByRole('button', { name: 'Ver recibo' }).click();
      await expect(page).toHaveURL(new RegExp(`/mis-pagos/${paymentId}$`));
      await expect(page.getByText('Completado').first()).toBeVisible();
      await page.goto(`/mis-servicios/${c.ref}`);
      await settle(page);
      await expect(page.getByTestId('service-payment-card')).toContainText(
        'Este servicio ya está pagado',
      );
      await expect(
        page.getByRole('button', { name: 'Pagar servicio' }),
      ).toHaveCount(0);
      // /pagar de un servicio ya pagado no cobra de nuevo.
      await page.goto(`/mis-servicios/${c.ref}/pagar`);
      await settle(page);
      await expect(page.getByTestId('checkout-already-paid')).toBeVisible();
      await captureScreen(page, 'pagar-ya-pagado');
      await scanA11y(page, 'pagar-ya-pagado');
    });

    await page.context().close();
  });

  test('CP-WEB-GW-102 Rechazar emite payment.failed: la UI informa el rechazo y permite intentar de nuevo', async ({
    browser,
  }) => {
    const c = await completedContractedServiceApi(
      cliente,
      pro,
      'checkout-rechazo',
    );
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${c.ref}/pagar`);
    await settle(page);
    await page.getByRole('button', { name: /Pagar Gs/ }).click();
    await frame(page).getByRole('button', { name: 'Rechazar' }).click();

    await expect(page.getByTestId('checkout-failed')).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText('El pago no se completó')).toBeVisible();
    await captureScreen(page, 'pagar-rechazado');
    await scanA11y(page, 'pagar-rechazado');
    const failedPayment = (await myPayments()).find(
      (p) => p.serviceId === c.ref,
    )!;
    expect((await statusOf(failedPayment.referenceId)).status).toBe('FAILED');

    await test.step('intentar de nuevo: tras un FAILED el backend crea un pago nuevo (DEF-BE-055) y reabre el checkout', async () => {
      await page.getByRole('button', { name: 'Intentar de nuevo' }).click();
      await expect(
        page.locator('iframe[name="dinelcoCheckout"]'),
      ).toBeVisible();
      await expect(
        frame(page).getByRole('button', { name: 'Aprobar' }),
      ).toBeVisible();
      const mine = (await myPayments()).filter((p) => p.serviceId === c.ref);
      expect(mine.map((p) => p.status).sort()).toEqual(['FAILED', 'PENDING']);
      await captureScreen(page, 'pagar-reintento');
      await frame(page).getByRole('button', { name: 'Aprobar' }).click();
      await expect(page.getByTestId('checkout-completed')).toBeVisible({
        timeout: 20_000,
      });
    });

    await page.context().close();
  });

  test('CP-WEB-GW-103 un servicio no completado queda bloqueado con un mensaje claro; forzar el POST da 409', async ({
    browser,
  }) => {
    const c = await contractedServiceApi(cliente, pro, 'checkout-bloqueado');
    const page = await asRole(browser, 'cliente_a');

    await page.goto(`/mis-servicios/${c.ref}`);
    await settle(page);
    await expect(page.getByTestId('service-payment-card')).toContainText(
      'El pago se habilita cuando el profesional complete el servicio',
    );
    await expect(
      page.getByRole('button', { name: /Pagar servicio/ }),
    ).toHaveCount(0);
    await captureScreen(page, 'mis-servicios-detalle-pago-bloqueado');
    await scanA11y(page, 'mis-servicios-detalle-pago-bloqueado');

    // Entrando por URL a /pagar tambien se explica y no se ofrece pagar.
    await page.goto(`/mis-servicios/${c.ref}/pagar`);
    await settle(page);
    await expect(page.getByTestId('checkout-blocked')).toContainText(
      'Todavía no podés pagar este servicio',
    );
    await expect(page.getByTestId('checkout-blocked')).toContainText(
      'Estado actual: Aceptado',
    );
    await expect(page.getByRole('button', { name: /Pagar/ })).toHaveCount(0);
    await captureScreen(page, 'pagar-bloqueado');
    await scanA11y(page, 'pagar-bloqueado');

    const proProfile = (await json<{ referenceId: string }>(
      await pro.get(be('professionals/me')),
    ))!;
    const forced = await cliente.post(be('payments'), {
      data: {
        serviceId: c.ref,
        professionalId: proProfile.referenceId,
        amount: 1000,
        currencyCode: 'PYG',
        paymentMethod: 'CREDIT_CARD',
        paymentProvider: 'DINELCO',
        isRecurring: false,
      },
    });
    expect(forced.status()).toBe(409);
    expect(await forced.text()).toMatch(/servicio completado/i);

    await page.context().close();
  });

  test('CP-WEB-GW-104 un pago PENDING se retoma sin duplicar y cada checkout-session es nueva', async ({
    browser,
  }) => {
    const c = await completedContractedServiceApi(
      cliente,
      pro,
      'checkout-retomar',
    );
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${c.ref}/pagar`);
    await settle(page);
    await page.getByRole('button', { name: /Pagar Gs/ }).click();
    await expect(page.locator('iframe[name="dinelcoCheckout"]')).toBeVisible();

    // El usuario recarga sin pagar: el pago PENDING se retoma, no se crea otro.
    await page.reload();
    await settle(page);
    await expect(page.getByText(/Ya tenés un pago pendiente/)).toBeVisible();
    await captureScreen(page, 'pagar-pendiente-retomar');
    await scanA11y(page, 'pagar-pendiente-retomar');
    await page
      .getByRole('button', { name: /Continuar el pago de Gs\.?\s?283\.500/ })
      .click();
    await expect(page.locator('iframe[name="dinelcoCheckout"]')).toBeVisible();
    const mine = (await myPayments()).filter((p) => p.serviceId === c.ref);
    expect(mine).toHaveLength(1);

    // Cada llamada crea una sesion nueva (token de un solo uso).
    const a = (await json<{ sessionId: string; integrityToken: string }>(
      await cliente.post(
        be(`payments/${mine[0].referenceId}/checkout-session`),
      ),
    ))!;
    const b = (await json<{ sessionId: string; integrityToken: string }>(
      await cliente.post(
        be(`payments/${mine[0].referenceId}/checkout-session`),
      ),
    ))!;
    expect(a.sessionId).not.toBe(b.sessionId);
    expect(a.integrityToken).not.toBe(b.integrityToken);

    await page.context().close();
  });

  test('CP-WEB-GW-105 un postMessage de otro origen se ignora: el pago no se da por confirmado', async ({
    browser,
  }) => {
    const c = await completedContractedServiceApi(
      cliente,
      pro,
      'checkout-origen',
    );
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${c.ref}/pagar`);
    await settle(page);
    await page.getByRole('button', { name: /Pagar Gs/ }).click();
    await expect(page.locator('iframe[name="dinelcoCheckout"]')).toBeVisible();

    // Mensaje forjado desde la propia pagina: su origin (Web) no es el `checkoutOrigin` del backend.
    await page.evaluate(() =>
      window.postMessage(
        { paymentStatus: 'payment.success' },
        window.location.origin,
      ),
    );
    await page.waitForTimeout(1500);
    await expect(page.getByTestId('checkout-processing')).toHaveCount(0);
    await expect(page.getByTestId('checkout-completed')).toHaveCount(0);
    const mine = (await myPayments()).find((p) => p.serviceId === c.ref)!;
    expect((await statusOf(mine.referenceId)).status).toBe('PENDING');

    await page.context().close();
  });

  test('CP-WEB-GW-106 otro cliente no puede abrir el pago de un servicio ajeno', async ({
    browser,
  }) => {
    const c = await completedContractedServiceApi(
      cliente,
      pro,
      'checkout-ajeno',
    );
    const other = await asRole(browser, 'cliente_b');
    await other.goto(`/mis-servicios/${c.ref}/pagar`);
    await settle(other);
    await expect(
      other.getByText('No se pudo cargar el servicio a pagar.'),
    ).toBeVisible();
    await expect(other.getByRole('button', { name: /Pagar Gs/ })).toHaveCount(
      0,
    );
    await captureScreen(other, 'pagar-servicio-ajeno');
    await scanA11y(other, 'pagar-servicio-ajeno');
    expect([403, 404]).toContain(
      (await clienteB.get(be(`services/${c.ref}`))).status(),
    );
    await other.context().close();
  });
});

test.describe('W3b-4 Defectos de backend corregidos', () => {
  // DEF-BE-055 (alta): un pago rechazado (FAILED) deja al servicio sin salida. POST /payments responde
  // 400 "Ya existe un pago para este servicio" y POST /payments/:id/checkout-session responde 409
  // PAYMENT_NOT_PENDING, asi que el cliente no puede reintentar tras un rechazo de la pasarela.
  // Repro: pagar con "Rechazar" (fake) -> el pago queda FAILED -> reintentar por cualquiera de las dos
  // vias (esperado: poder crear un pago nuevo o reabrir el checkout).
  test('CP-WEB-GW-107 DEF-BE-055: tras un pago rechazado el cliente puede reintentar el pago del servicio', async () => {
    const c = await completedContractedServiceApi(cliente, pro, 'def055');
    const proRef = (await json<{ referenceId: string }>(
      await pro.get(be('professionals/me')),
    ))!.referenceId;
    const body = {
      serviceId: c.ref,
      professionalId: proRef,
      amount: 270000,
      currencyCode: 'PYG',
      paymentMethod: 'CREDIT_CARD',
      paymentProvider: 'DINELCO',
      isRecurring: false,
    };
    const first = (await json<{ referenceId: string }>(
      await cliente.post(be('payments'), { data: body }),
    ))!;
    // El rechazo lo dispara la pasarela fake: se simula con el mismo endpoint que usa su iframe.
    const session = (await json<{
      sessionId: string;
      integrityToken: string;
      checkoutOrigin: string;
    }>(
      await cliente.post(be(`payments/${first.referenceId}/checkout-session`)),
    ))!;
    const decision = await cliente.post(
      `${session.checkoutOrigin}/tekoapp-backend/api/v1/payment-gateway/fake/sessions/${session.sessionId}/decision`,
      { data: { token: session.integrityToken, decision: 'REJECTED' } },
    );
    expect(decision.status()).toBeLessThan(300);
    expect(
      (await json<{ status: string }>(
        await cliente.get(be(`payments/${first.referenceId}/status`)),
      ))!.status,
    ).toBe('FAILED');

    const retry = await cliente.post(be('payments'), { data: body });
    const reopen = await cliente.post(
      be(`payments/${first.referenceId}/checkout-session`),
    );
    test.info().annotations.push({
      type: 'DEF-BE-055',
      description: `POST /payments -> ${retry.status()}; checkout-session del FAILED -> ${reopen.status()}`,
    });
    expect(retry.status() === 201 || reopen.status() === 201).toBe(true);
  });
});
