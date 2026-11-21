/**
 * Suite: W3b-3 Ver contrato, firmar en orden (cliente y profesional) y descargar el PDF (UI) contra el backend REAL.
 * Casos: CP-WEB-CTR-211..214 (ver test/qa/casos/CP-CTR.md)
 * Tipo: e2e (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado (MinIO para el PDF); fixtures cliente_a,
 *   cliente_b y pro_aprobado. El servicio con presupuesto elegido y contrato generado se prepara por API.
 *   Ubicacion: `/mis-contratos` y `/mis-contratos/[id]` (cliente), `/pro/contratos` y `/pro/contratos/[id]`
 *   (profesional); el hub `/mis-servicios/[id]` lleva al contrato.
 * Trazabilidad: plan maestro §8a pantalla 3; firma secuencial cliente -> profesional, PDF solo firmado
 *   por ambas partes (403 antes), tercero 403; DEF-BE-056 (el resumen no trae el servicio).
 */
import { expect, test, type APIRequestContext } from '@playwright/test';
import {
  captureScreen,
  loginWith,
  newBffContext,
  registerViaApi,
  scanA11y,
  settle,
} from './support';
import { asRole, be, json } from './support/w3';
import { contractedServiceApi } from './support/w3b';

let cliente: APIRequestContext;
let pro: APIRequestContext;
let baseURL: string;

test.beforeAll(async ({}, testInfo) => {
  baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  pro = await newBffContext(baseURL, 'pro_aprobado');
});

test.describe('W3b-3 Contrato', () => {
  test('CP-WEB-CTR-211 cliente firma primero, el profesional despues, y ambos descargan el PDF', async ({
    browser,
  }) => {
    const c = await contractedServiceApi(cliente, pro, 'contrato-ui');
    const ref = c.contract.referenceId;
    const clientPage = await asRole(browser, 'cliente_a');

    await test.step('desde el hub del servicio, "Ir al contrato" abre el contrato', async () => {
      await clientPage.goto(`/mis-servicios/${c.ref}`);
      await settle(clientPage);
      await clientPage.getByRole('button', { name: 'Ir al contrato' }).click();
      await expect(clientPage).toHaveURL(new RegExp(`/mis-contratos/${ref}$`));
    });

    await test.step('paso actual claro: firma del cliente; contenido y total en PYG; PDF deshabilitado', async () => {
      await expect(clientPage.getByTestId('step-client')).toHaveAttribute(
        'data-state',
        'current',
      );
      await expect(clientPage.getByTestId('step-professional')).toHaveAttribute(
        'data-state',
        'waiting',
      );
      await expect(
        clientPage.getByText(/Gs\.?\s?270\.000/).first(),
      ).toBeVisible();
      await expect(
        clientPage.getByRole('button', { name: 'Descargar PDF' }),
      ).toBeDisabled();
      await captureScreen(clientPage, 'mis-contratos-detalle-firma-cliente');
      await scanA11y(clientPage, 'mis-contratos-detalle-firma-cliente');
    });

    await test.step('firmar sin nombre ni aceptacion muestra errores y no envia', async () => {
      await clientPage.getByRole('button', { name: 'Firmar contrato' }).click();
      await expect(
        clientPage.getByText('Ingresá tu nombre completo'),
      ).toBeVisible();
      await expect(
        clientPage.getByText('Tenés que aceptar para firmar'),
      ).toBeVisible();
      const state = (await json<{ status: string }>(
        await cliente.get(be(`contracts/${ref}`)),
      ))!;
      expect(state.status).toBe('PENDING_CLIENT_SIGNATURE');
    });

    await test.step('el cliente firma y queda esperando al profesional', async () => {
      await clientPage.getByLabel('Nombre completo').fill('Cliente A');
      await clientPage.getByRole('checkbox').click();
      await clientPage.getByRole('button', { name: 'Firmar contrato' }).click();
      await expect(clientPage.getByTestId('step-client')).toHaveAttribute(
        'data-state',
        'done',
      );
      await expect(
        clientPage.getByText(/Esperando: Firma del profesional/),
      ).toBeVisible();
      await expect(
        clientPage.getByRole('button', { name: 'Firmar contrato' }),
      ).toHaveCount(0);
      await captureScreen(clientPage, 'mis-contratos-detalle-espera-pro');
    });

    const proPage = await asRole(browser, 'pro_aprobado');
    await test.step('el profesional lo encuentra en /pro/contratos y firma', async () => {
      await proPage.goto('/pro/contratos');
      await settle(proPage);
      const row = proPage.getByRole('row').filter({ hasText: c.title });
      await expect(row).toContainText('Falta la firma del profesional');
      await captureScreen(proPage, 'pro-contratos');
      await scanA11y(proPage, 'pro-contratos');
      await row.getByRole('link', { name: c.title }).click();
      await expect(proPage).toHaveURL(new RegExp(`/pro/contratos/${ref}$`));
      await expect(proPage.getByTestId('step-professional')).toHaveAttribute(
        'data-state',
        'current',
      );
      await captureScreen(proPage, 'pro-contratos-detalle-firma-pro');
      await scanA11y(proPage, 'pro-contratos-detalle-firma-pro');
      await proPage.getByLabel('Nombre completo').fill('Pro Aprobado');
      await proPage.getByRole('checkbox').click();
      await proPage.getByRole('button', { name: 'Firmar contrato' }).click();
      await expect(
        proPage.getByText('El contrato está firmado por ambas partes.'),
      ).toBeVisible();
      await expect(proPage.getByTestId('step-professional')).toHaveAttribute(
        'data-state',
        'done',
      );
      await captureScreen(proPage, 'pro-contratos-detalle-firmado');
    });

    await test.step('ambos descargan el PDF (application/pdf, %PDF)', async () => {
      const pdfBtn = proPage.getByRole('button', { name: 'Descargar PDF' });
      await expect(pdfBtn).toBeEnabled();
      // El navegador puede abrir el PDF en otra pestana o descargarlo: cualquiera de los dos vale.
      const opened = Promise.race([
        proPage
          .waitForEvent('download', { timeout: 15_000 })
          .then(() => 'download'),
        proPage
          .context()
          .waitForEvent('page', { timeout: 15_000 })
          .then(() => 'popup'),
      ]);
      await pdfBtn.click();
      expect(['download', 'popup']).toContain(await opened);

      const res = await cliente.get(be(`contracts/${ref}/pdf`));
      expect(res.status()).toBe(200);
      const file = await cliente.get((await json<{ url: string }>(res))!.url);
      expect(file.headers()['content-type']).toContain('application/pdf');
      expect((await file.body()).subarray(0, 5).toString('latin1')).toBe(
        '%PDF-',
      );

      await clientPage.goto(`/mis-contratos/${ref}`);
      await settle(clientPage);
      await expect(
        clientPage.getByRole('button', { name: 'Descargar PDF' }),
      ).toBeEnabled();
      await captureScreen(clientPage, 'mis-contratos-detalle-firmado');
      await scanA11y(clientPage, 'mis-contratos-detalle-firmado');
    });

    await clientPage.context().close();
    await proPage.context().close();
  });

  test('CP-WEB-CTR-212 el profesional fuera de turno no ve el formulario; un tercero no accede al contrato', async ({
    browser,
  }) => {
    const c = await contractedServiceApi(cliente, pro, 'contrato-turno');
    const ref = c.contract.referenceId;

    const proPage = await asRole(browser, 'pro_aprobado');
    await proPage.goto(`/pro/contratos/${ref}`);
    await settle(proPage);
    await expect(
      proPage.getByText(/Esperando: Firma del cliente/),
    ).toBeVisible();
    await expect(
      proPage.getByRole('button', { name: 'Firmar contrato' }),
    ).toHaveCount(0);
    await expect(
      proPage.getByRole('button', { name: 'Descargar PDF' }),
    ).toBeDisabled();
    await captureScreen(proPage, 'pro-contratos-detalle-fuera-de-turno');
    await scanA11y(proPage, 'pro-contratos-detalle-fuera-de-turno');

    const otro = await asRole(browser, 'cliente_b');
    await otro.goto(`/mis-contratos/${ref}`);
    await settle(otro);
    await expect(
      otro.getByText('No tenés acceso a este contrato o no existe.'),
    ).toBeVisible();
    await expect(otro.getByText(c.title)).toHaveCount(0);
    await expect(otro.getByText('Premium')).toHaveCount(0);
    await captureScreen(otro, 'mis-contratos-detalle-tercero');
    await scanA11y(otro, 'mis-contratos-detalle-tercero');

    await proPage.context().close();
    await otro.context().close();
  });

  test('CP-WEB-CTR-213 un usuario sin contratos ve el estado vacio', async ({
    browser,
  }) => {
    const creds = await registerViaApi(baseURL, {
      firstName: 'Sin',
      lastName: 'Contratos',
    });
    const ctx = await browser.newContext({ locale: 'es-PY' });
    const page = await ctx.newPage();
    await loginWith(page, creds);
    await page.goto('/mis-contratos');
    await settle(page);
    await expect(page.getByText('Todavía no tenés contratos')).toBeVisible();
    await captureScreen(page, 'mis-contratos-vacio');
    await scanA11y(page, 'mis-contratos-vacio');
    await ctx.close();
  });
});

test.describe('W3b-3 Defectos de backend abiertos', () => {
  // DEF-BE-056 (baja): GET /contracts devuelve un resumen sin el referenceId del servicio, asi que
  // desde un servicio no se puede saber si ya tiene contrato (la Web usa el `generate-contract`
  // idempotente y, en la lista, el titulo del servicio). Repro: cliente GET /contracts ->
  // data[0].serviceReferenceId es undefined.
  test('CP-WEB-CTR-214 DEF-BE-056: el resumen de contratos incluye el servicio al que pertenece', async () => {
    test.fail(
      true,
      'DEF-BE-056: GET /contracts sin serviceReferenceId en el resumen',
    );
    await contractedServiceApi(cliente, pro, 'def056');
    const list = (await json<{ data: Record<string, unknown>[] }>(
      await cliente.get(be('contracts')),
    ))!.data;
    test.info().annotations.push({
      type: 'DEF-BE-056',
      description: `claves del resumen: ${Object.keys(list[0]).join(',')}`,
    });
    expect(list[0].serviceReferenceId).toBeTruthy();
  });
});
