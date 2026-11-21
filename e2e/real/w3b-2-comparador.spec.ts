/**
 * Suite: W3b-2 Comparador de opciones de presupuesto y eleccion del cliente (UI) contra el backend REAL.
 * Casos: CP-WEB-BUD-211..213 (ver test/qa/casos/CP-BUD.md)
 * Tipo: e2e (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; fixtures cliente_a, cliente_b y pro_aprobado.
 *   El estado previo (oferta y presupuesto del pro) se prepara por API; la UI cubre solo la pantalla.
 *   Ubicacion: `/mis-servicios/[id]` (se llega desde el titulo del servicio en `/mis-servicios`).
 * Trazabilidad: plan maestro §8a pantalla 2; select acepta la oferta con esa opcion y rechaza las demas;
 *   select de una oferta no PENDING -> 409; `:id` = Services.referenceId.
 */
import { expect, test, type APIRequestContext } from '@playwright/test';
import { captureScreen, newBffContext, scanA11y, settle } from './support';
import { asRole, be, cancelCleanup, json } from './support/w3';
import { listOptionsApi, serviceWithBudgetApi } from './support/w3b';
import { budgetPath } from './support/w3';

let cliente: APIRequestContext;
let clienteB: APIRequestContext;
let pro: APIRequestContext;

test.beforeAll(async ({}, testInfo) => {
  const baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  clienteB = await newBffContext(baseURL, 'cliente_b');
  pro = await newBffContext(baseURL, 'pro_aprobado');
});

test.describe('W3b-2 Comparador de presupuestos', () => {
  test('CP-WEB-BUD-211 el cliente compara las opciones lado a lado y elige Premium', async ({
    browser,
  }) => {
    const s = await serviceWithBudgetApi(cliente, pro, 'comparador');
    const page = await asRole(browser, 'cliente_a');

    await test.step('desde Mis servicios, el titulo abre el detalle con las ofertas', async () => {
      await page.goto('/mis-servicios');
      await settle(page);
      await page.getByRole('link', { name: s.title }).click();
      await expect(page).toHaveURL(new RegExp(`/mis-servicios/${s.ref}$`));
      await expect(page.getByText('Ofertas recibidas')).toBeVisible();
    });

    await test.step('las dos opciones se ven lado a lado con total PYG y el de menor precio marcado', async () => {
      const basico = page.getByTestId('compare-option-Básico');
      const premium = page.getByTestId('compare-option-Premium');
      await expect(basico).toContainText(/Gs\.?\s?160\.000/);
      await expect(premium).toContainText(/Gs\.?\s?270\.000/);
      await expect(basico).toContainText('Menor precio');
      await expect(premium).not.toContainText('Menor precio');
      // Lado a lado: en escritorio, mismo renglon (misma coordenada Y).
      const [b, p] = [await basico.boundingBox(), await premium.boundingBox()];
      expect(Math.abs(b!.y - p!.y)).toBeLessThan(4);
      expect(p!.x).toBeGreaterThan(b!.x);
      await captureScreen(page, 'mis-servicios-detalle-comparador');
      await scanA11y(page, 'mis-servicios-detalle-comparador');
    });

    await test.step('elegir pide confirmacion y marca Premium como elegida', async () => {
      await page.getByRole('button', { name: 'Elegir Premium' }).click();
      await expect(page.getByText('¿Elegir la opción Premium?')).toBeVisible();
      await captureScreen(page, 'mis-servicios-detalle-confirmar');
      await scanA11y(page, 'mis-servicios-detalle-confirmar');
      await page.getByRole('button', { name: 'Sí, elegir' }).click();
      await expect(
        page.getByTestId('compare-option-Premium').getByText('Elegida'),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: /^Elegir / })).toHaveCount(
        0,
      );
      await expect(
        page.getByRole('button', { name: 'Generar contrato' }),
      ).toBeVisible();
      await captureScreen(page, 'mis-servicios-detalle-elegida');
    });

    await test.step('el backend refleja la eleccion y el servicio queda aceptado', async () => {
      const options = await listOptionsApi(cliente, s.ref, s.offerRef);
      expect(options.filter((o) => o.isSelected).map((o) => o.label)).toEqual([
        'Premium',
      ]);
      const svc = (await json<{ status: string }>(
        await cliente.get(be(`services/${s.ref}`)),
      ))!;
      expect(svc.status).toBe('ACCEPTED');
    });

    await page.getByRole('button', { name: 'Generar contrato' }).click();
    await expect(page.getByText('Contrato generado.')).toBeVisible();

    await page.context().close();
  });

  test('CP-WEB-BUD-212 si otra pestana ya eligio, la UI muestra el motivo del 409 y se refresca', async ({
    browser,
  }) => {
    const s = await serviceWithBudgetApi(cliente, pro, 'conflicto');
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${s.ref}`);
    await settle(page);
    await expect(page.getByTestId('compare-option-Premium')).toBeVisible();

    // Otra sesion elige Basico mientras esta pantalla sigue mostrando ambas opciones.
    const options = await listOptionsApi(cliente, s.ref, s.offerRef);
    const basico = options.find((o) => o.label === 'Básico')!;
    const sel = await cliente.patch(
      be(`${budgetPath(s.ref, s.offerRef)}/${basico.referenceId}/select`),
    );
    expect(sel.status()).toBe(200);

    await page.getByRole('button', { name: 'Elegir Premium' }).click();
    await page.getByRole('button', { name: 'Sí, elegir' }).click();
    // El 409 trae un mensaje claro del backend (no "Error 409"): se muestra en un toast.
    const toast = page.locator('[data-sonner-toast]').first();
    await expect(toast).toBeVisible();
    const message = (await toast.innerText()).trim();
    expect(message).not.toMatch(/Error 409|Internal/);
    expect(message.length).toBeGreaterThan(10);
    test.info().annotations.push({ type: 'mensaje-409', description: message });
    await captureScreen(page, 'mis-servicios-detalle-conflicto');
    // Tras el refresco queda marcada la opcion que gano (Basico) y no se puede elegir otra.
    await expect(
      page.getByTestId('compare-option-Básico').getByText('Elegida'),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: /^Elegir / })).toHaveCount(0);

    await page.context().close();
  });

  test('CP-WEB-BUD-213 estados vacio y error: servicio sin ofertas y servicio ajeno', async ({
    browser,
  }) => {
    const { createServiceApi } = await import('./support/w3');
    const svc = await createServiceApi(
      cliente,
      `E2E W3B ${Date.now()} sin ofertas`,
    );
    const page = await asRole(browser, 'cliente_a');
    await page.goto(`/mis-servicios/${svc.referenceId}`);
    await settle(page);
    await expect(page.getByText('Todavía no recibiste ofertas')).toBeVisible();
    await captureScreen(page, 'mis-servicios-detalle-vacio');
    await scanA11y(page, 'mis-servicios-detalle-vacio');

    // Otro cliente no accede: el detalle ajeno cae al estado de error (el backend responde 403/404).
    expect([403, 404]).toContain(
      (await clienteB.get(be(`services/${svc.referenceId}/requests`))).status(),
    );
    const other = await asRole(browser, 'cliente_b');
    await other.goto(`/mis-servicios/${svc.referenceId}`);
    await settle(other);
    await expect(other.getByText('Todavía no recibiste ofertas')).toHaveCount(
      0,
    );
    await captureScreen(other, 'mis-servicios-detalle-ajeno');
    await scanA11y(other, 'mis-servicios-detalle-ajeno');

    await other.context().close();
    await page.context().close();
    await cancelCleanup(cliente, svc.referenceId);
  });
});

test.describe('W3b-2 Defectos de backend abiertos', () => {
  // DEF-BE-054 (media): GET /services/:id/requests devuelve `professional` SIN el objeto `user`
  // (nombre y apellido), asi que el cliente compara ofertas anonimas. La Web lo mitiga con un enlace
  // al perfil publico. Repro: cliente GET /services/:id/requests -> data[0].professional.user es undefined.
  test('CP-WEB-BUD-214 DEF-BE-054: la oferta incluye el nombre del profesional para que el cliente sepa quien oferta', async () => {
    test.fail(
      true,
      'DEF-BE-054: professional.user ausente en GET /services/:id/requests',
    );
    const s = await serviceWithBudgetApi(cliente, pro, 'def054');
    const offers = (await json<{
      data: { professional?: { user?: { firstName: string } } }[];
    }>(await cliente.get(be(`services/${s.ref}/requests`))))!.data;
    test.info().annotations.push({
      type: 'DEF-BE-054',
      description: `professional.user = ${JSON.stringify(offers[0].professional?.user)}`,
    });
    expect(offers[0].professional?.user?.firstName).toBeTruthy();
    await cancelCleanup(cliente, s.ref);
  });
});
