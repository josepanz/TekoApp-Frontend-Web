/**
 * Suite: W3b-5 Metodos de pago del cliente (alta, predeterminado unico, baja, no borrar el ultimo) contra el backend REAL.
 * Casos: CP-WEB-PAY-211..213 y CP-WEB-PAY-214 (DEF-BE-057) (ver test/qa/casos/CP-PAY.md)
 * Tipo: e2e (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado. Cada caso usa un usuario nuevo (registro por API)
 *   para partir sin metodos. Ubicacion: `/mis-pagos/metodos` (boton "Metodos de pago" en `/mis-pagos`).
 * Trazabilidad: plan maestro §8a pantalla 5; un solo predeterminado, 404 sobre metodos ajenos, DELETE del
 *   ultimo metodo -> 400 con mensaje; DEF-BE-057 (details sin validar).
 */
import { expect, test, type Page } from '@playwright/test';
import {
  captureScreen,
  loginWith,
  newBffContextWith,
  registerViaApi,
  scanA11y,
  settle,
} from './support';
import { be, json } from './support/w3';

let baseURL: string;
test.beforeAll(async ({}, testInfo) => {
  baseURL = String(testInfo.project.use.baseURL);
});

async function newUserPage(
  browser: import('@playwright/test').Browser,
  label: string,
) {
  const creds = await registerViaApi(baseURL, {
    firstName: 'Metodos',
    lastName: label,
  });
  const ctx = await browser.newContext({ locale: 'es-PY' });
  const page = await ctx.newPage();
  await loginWith(page, creds);
  return { creds, ctx, page };
}

async function addCard(
  page: Page,
  name: string,
  brand: 'Visa' | 'Mastercard',
  last4: string,
) {
  await page.getByRole('button', { name: 'Agregar método' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nombre').fill(name);
  await dialog.getByLabel('Marca').click();
  await page.getByRole('option', { name: brand }).click();
  await dialog.getByLabel('Últimos 4 dígitos').fill(last4);
  await dialog.getByLabel('Mes de vencimiento').fill('12');
  await dialog.getByLabel('Año de vencimiento').fill('2099');
  return dialog;
}

test.describe('W3b-5 Metodos de pago', () => {
  test('CP-WEB-PAY-211 alta, predeterminado unico, baja y proteccion del ultimo metodo por la UI', async ({
    browser,
  }) => {
    const { creds, ctx, page } = await newUserPage(browser, 'ciclo');

    await test.step('desde Mis pagos se llega a Metodos de pago, vacio al inicio', async () => {
      await page.goto('/mis-pagos');
      await settle(page);
      await page.getByRole('button', { name: 'Métodos de pago' }).click();
      await expect(page).toHaveURL(/\/mis-pagos\/metodos$/);
      await expect(
        page.getByText('Todavía no guardaste métodos de pago'),
      ).toBeVisible();
      await captureScreen(page, 'mis-pagos-metodos-vacio');
      await scanA11y(page, 'mis-pagos-metodos-vacio');
    });

    await test.step('validacion del formulario: campos vacios y tarjeta vencida', async () => {
      await page.getByRole('button', { name: 'Agregar método' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('button', { name: 'Guardar método' }).click();
      await expect(
        dialog.getByText('Este campo es obligatorio').first(),
      ).toBeVisible();
      await expect(
        dialog.getByText('Ingresá exactamente 4 dígitos'),
      ).toBeVisible();
      await captureScreen(page, 'mis-pagos-metodos-validacion');
      await scanA11y(page, 'mis-pagos-metodos-validacion');
      await dialog.getByLabel('Mes de vencimiento').fill('1');
      await dialog.getByLabel('Año de vencimiento').fill('2020');
      await dialog.getByRole('button', { name: 'Guardar método' }).click();
      await expect(dialog.getByText('Ingresá un año vigente')).toBeVisible();
      await page.keyboard.press('Escape');
    });

    await test.step('el primer metodo queda como predeterminado', async () => {
      const dialog = await addCard(page, 'Visa personal', 'Visa', '4242');
      await dialog.getByRole('button', { name: 'Guardar método' }).click();
      const row = page.getByRole('row').filter({ hasText: 'Visa personal' });
      await expect(row).toContainText('Predeterminado');
      await expect(row).toContainText('Visa •••• 4242');
      await expect(row).toContainText('vence 12/2099');
      await captureScreen(page, 'mis-pagos-metodos-uno');
    });

    await test.step('un segundo metodo y cambiar el predeterminado deja uno solo', async () => {
      const dialog = await addCard(
        page,
        'Master trabajo',
        'Mastercard',
        '5555',
      );
      await dialog.getByRole('button', { name: 'Guardar método' }).click();
      const second = page
        .getByRole('row')
        .filter({ hasText: 'Master trabajo' });
      await expect(second).toBeVisible();
      await expect(second).not.toContainText('Predeterminado');
      await captureScreen(page, 'mis-pagos-metodos-dos');
      await scanA11y(page, 'mis-pagos-metodos-dos');
      await page
        .getByRole('button', { name: 'Hacer predeterminado Master trabajo' })
        .click();
      await expect(second).toContainText('Predeterminado');
      await expect(
        page.getByText('Predeterminado', { exact: true }),
      ).toHaveCount(1);
      await expect(
        page.getByRole('row').filter({ hasText: 'Visa personal' }),
      ).not.toContainText('Predeterminado');
    });

    await test.step('eliminar la tarjeta no predeterminada y proteger la ultima', async () => {
      await page
        .getByRole('button', { name: 'Eliminar Visa personal' })
        .click();
      await expect(page.getByText('¿Eliminar Visa personal?')).toBeVisible();
      await captureScreen(page, 'mis-pagos-metodos-confirmar-baja');
      await scanA11y(page, 'mis-pagos-metodos-confirmar-baja');
      await page.getByRole('button', { name: 'Sí, eliminar' }).click();
      await expect(
        page.getByRole('row').filter({ hasText: 'Visa personal' }),
      ).toHaveCount(0);
      const last = page.getByRole('button', {
        name: 'Eliminar Master trabajo',
      });
      await expect(last).toBeDisabled();
      await expect(
        page.getByText('Es tu único método de pago', { exact: false }).first(),
      ).toBeVisible();
      await captureScreen(page, 'mis-pagos-metodos-ultimo');
    });

    await test.step('el backend tambien rechaza borrar el ultimo (400 con mensaje) y no filtra metodos ajenos', async () => {
      const api = await newBffContextWith(baseURL, creds);
      const methods = (await json<{ referenceId: string }[]>(
        await api.get(be('payments/methods')),
      ))!;
      expect(methods).toHaveLength(1);
      const res = await api.delete(
        be(`payments/methods/${methods[0].referenceId}`),
      );
      expect(res.status()).toBe(400);
      expect(await res.text()).toMatch(/.{10,}/);
      expect(await res.text()).not.toMatch(/Internal server error/i);
      const other = await newBffContextWith(
        baseURL,
        await registerViaApi(baseURL, {
          firstName: 'Otro',
          lastName: 'Usuario',
        }),
      );
      expect(
        (
          await other.delete(be(`payments/methods/${methods[0].referenceId}`))
        ).status(),
      ).toBe(404);
    });

    await ctx.close();
  });

  test('CP-WEB-PAY-212 el efectivo se guarda sin datos de tarjeta', async ({
    browser,
  }) => {
    const { ctx, page } = await newUserPage(browser, 'efectivo');
    await page.goto('/mis-pagos/metodos');
    await settle(page);
    await page.getByRole('button', { name: 'Agregar método' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Nombre').fill('Pago en mano');
    await dialog.getByLabel('Tipo').click();
    await page.getByRole('option', { name: 'Efectivo' }).click();
    await expect(dialog.getByLabel('Últimos 4 dígitos')).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Guardar método' }).click();
    const row = page.getByRole('row').filter({ hasText: 'Pago en mano' });
    await expect(row).toContainText('Efectivo');
    await expect(row).toContainText('Predeterminado');
    await ctx.close();
  });

  test('CP-WEB-PAY-213 estado de error: si la lista falla se muestra el error con reintento', async ({
    browser,
  }) => {
    const { ctx, page } = await newUserPage(browser, 'error');
    await page.route('**/api/backend/payments/methods', (route) =>
      route.request().method() === 'GET'
        ? route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({ message: 'Error interno' }),
          })
        : route.continue(),
    );
    await page.goto('/mis-pagos/metodos');
    await settle(page);
    await expect(
      page.getByText(/No se pudieron cargar tus métodos de pago/),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Reintentar' }),
    ).toBeVisible();
    await captureScreen(page, 'mis-pagos-metodos-error');
    await scanA11y(page, 'mis-pagos-metodos-error');
    await ctx.close();
  });
});

test.describe('W3b-5 Defectos de backend abiertos', () => {
  // DEF-BE-057 (media): POST /payments/methods no valida `details`: acepta cardLast4 de 2 digitos,
  // mes 13 y año vencido (201). Repro: POST {type:CREDIT_CARD, provider:DINELCO, details:{cardLast4:'42',
  // cardExpMonth:13, cardExpYear:2001}} -> 201 (esperado 400). La Web valida antes de enviar.
  test('CP-WEB-PAY-214 DEF-BE-057: el backend rechaza detalles de tarjeta invalidos al crear un metodo', async () => {
    test.fail(
      true,
      'DEF-BE-057: details de la tarjeta sin validar en POST /payments/methods',
    );
    const api = await newBffContextWith(
      baseURL,
      await registerViaApi(baseURL, { firstName: 'Def', lastName: '057' }),
    );
    const res = await api.post(be('payments/methods'), {
      data: {
        name: 'invalida',
        type: 'CREDIT_CARD',
        provider: 'DINELCO',
        details: { cardLast4: '42', cardExpMonth: 13, cardExpYear: 2001 },
      },
    });
    test.info().annotations.push({
      type: 'DEF-BE-057',
      description: `POST /payments/methods con details invalidos -> ${res.status()}`,
    });
    expect(res.status()).toBe(400);
  });
});
