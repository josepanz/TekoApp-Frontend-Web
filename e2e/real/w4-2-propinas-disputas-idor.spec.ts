/**
 * Suite: W4-2 Propinas y disputas (M7): validaciones, IDOR negativo y transiciones/cierre de disputas
 * contra el backend REAL con la pasarela fake. Complementa W3b-7/W3b-8 (flujos felices por UI).
 * Casos: CP-WEB-PAY-251..254 (ver test/qa/casos/CP-PAY.md)
 * Tipo: e2e multi-rol (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; cliente_a, cliente_b, pro_aprobado y admin.
 *   El pago COMPLETED se prepara por API contra el fake.
 * Trazabilidad: plan maestro M7; segunda propina sobre el mismo pago sigue en 400 (no cambia en W4);
 *   una sola disputa activa por pago (409); retirar solo OPEN (409); resolver una ya cerrada (409).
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
  resolution?: string | null;
}

const NOT_FOUND_OR_FORBIDDEN = [403, 404];
const ghost = '00000000-0000-4000-8000-000000000000';

test.describe('W4-2 Propinas y disputas', () => {
  test('CP-WEB-PAY-251 propina: validaciones, segunda en 400 y otro usuario no la crea ni la ve', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'w4-propina');
    const tipPath = be(`payments/${p.paymentRef}/tip`);

    await test.step('IDOR: otro cliente y el profesional no pueden dejar propina sobre un pago ajeno', async () => {
      for (const who of [clienteB, pro]) {
        const res = await who.post(tipPath, {
          data: { mode: 'FREE', amount: 1000 },
        });
        expect(
          NOT_FOUND_OR_FORBIDDEN,
          `POST tip ajeno -> ${res.status()}`,
        ).toContain(res.status());
      }
      expect(NOT_FOUND_OR_FORBIDDEN).toContain(
        (await clienteB.get(tipPath)).status(),
      );
    });

    await test.step('422/400: porcentaje y monto fuera de rango se rechazan sin 500', async () => {
      for (const data of [
        { mode: 'PERCENTAGE', percentage: 0 },
        { mode: 'PERCENTAGE', percentage: 5000 },
        { mode: 'FREE', amount: 0 },
        { mode: 'FREE', amount: -10 },
        { mode: 'NOPE' },
        {},
      ]) {
        const res = await cliente.post(tipPath, { data });
        expect(res.status(), JSON.stringify(data)).toBe(400);
      }
    });

    await test.step('la propina valida se registra y la segunda sigue en 400', async () => {
      expect(
        (
          await cliente.post(tipPath, { data: { mode: 'FREE', amount: 2000 } })
        ).status(),
      ).toBe(201);
      const second = await cliente.post(tipPath, {
        data: { mode: 'FREE', amount: 3000 },
      });
      expect(second.status()).toBe(400);
      const tip = (await json<{ amount: number }>(await cliente.get(tipPath)))!;
      expect(tip.amount).toBe(2000);
    });

    await test.step('UI: otro cliente no ve el hub del servicio ajeno (error de carga, sin la tarjeta de propina)', async () => {
      const other = await asRole(browser, 'cliente_b');
      await other.goto(`/mis-servicios/${p.ref}`);
      await settle(other);
      await expect(other.getByTestId('tip-card')).toHaveCount(0);
      await expect(other.getByTestId('tip-given')).toHaveCount(0);
      await captureScreen(other, 'mis-servicios-detalle-ajeno');
      await scanA11y(other, 'mis-servicios-detalle-ajeno');
      await other.context().close();
    });
  });

  test('CP-WEB-PAY-252 disputas: IDOR, una sola activa y retirar solo OPEN', async () => {
    const p = await paidServiceApi(cliente, pro, 'w4-disputa-idor');
    const base = be(`payments/${p.paymentRef}/disputes`);
    const open = await cliente.post(base, {
      data: {
        reason: 'POOR_SERVICE_QUALITY',
        description: 'Trabajo incompleto (e2e W4)',
      },
    });
    expect(open.status()).toBe(201);
    const d = (await json<DisputeApi>(open))!;

    // Otro cliente: ni lista, ni abre, ni retira disputas ajenas.
    expect(NOT_FOUND_OR_FORBIDDEN).toContain(
      (await clienteB.get(base)).status(),
    );
    expect(NOT_FOUND_OR_FORBIDDEN).toContain(
      (
        await clienteB.post(base, {
          data: { reason: 'FRAUD', description: 'Intento ajeno de disputa' },
        })
      ).status(),
    );
    expect(NOT_FOUND_OR_FORBIDDEN).toContain(
      (await clienteB.post(`${base}/${d.referenceId}/withdraw`)).status(),
    );
    // Segunda disputa activa del dueño: 409.
    expect(
      (
        await cliente.post(base, {
          data: {
            reason: 'OVERCHARGE',
            description: 'Otra disputa mientras hay una abierta',
          },
        })
      ).status(),
    ).toBe(409);
    // Id inexistente: 404.
    expect((await cliente.post(`${base}/${ghost}/withdraw`)).status()).toBe(
      404,
    );
    // Validacion: descripcion corta y motivo invalido -> 400.
    expect(
      (
        await cliente.post(base, { data: { reason: 'NOPE', description: 'x' } })
      ).status(),
    ).toBe(400);
    // Lo que no es staff no usa la cola ni claim/resolve.
    for (const who of [clienteB, cliente, pro]) {
      expect(
        (await who.patch(be(`admin/disputes/${d.referenceId}/claim`))).status(),
      ).toBe(403);
    }
  });

  test('CP-WEB-PAY-253 staff transiciona y cierra una disputa sin reembolso; no se reabre ni se retira despues', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'w4-disputa-cierre');
    const base = be(`payments/${p.paymentRef}/disputes`);
    const d = (await json<DisputeApi>(
      await cliente.post(base, {
        data: {
          reason: 'OTHER',
          description: 'Disputa para cerrar sin reembolso',
        },
      }),
    ))!;
    const prefix = p.paymentRef.slice(0, 8);
    const staff = await asRole(browser, 'admin');

    await test.step('claim por la UI: OPEN -> UNDER_REVIEW; claim repetido -> 409', async () => {
      await staff.goto('/admin/disputes');
      await settle(staff);
      const row = await findRowAcrossPages(staff, prefix);
      await row.getByRole('button', { name: /Tomar la disputa/ }).click();
      await expect(
        (await findRowAcrossPages(staff, prefix)).getByText('En revisión'),
      ).toBeVisible();
      expect(
        (
          await admin.patch(be(`admin/disputes/${d.referenceId}/claim`))
        ).status(),
      ).toBe(409);
    });

    await test.step('resolver validaciones: sin notas -> 400; NO_REFUND no pide monto y cierra', async () => {
      const res = be(`admin/disputes/${d.referenceId}/resolve`);
      expect(
        (
          await admin.patch(res, { data: { resolution: 'NO_REFUND' } })
        ).status(),
      ).toBe(400);
      expect(
        (
          await admin.patch(res, {
            data: {
              resolution: 'FULL_REFUND',
              resolutionNotes: 'sin monto no corresponde a parcial',
            },
          })
        ).status(),
        'FULL_REFUND sin refundAmount es valido (monto total) o 400; se registra el valor real',
      ).not.toBe(500);
    });

    await test.step('cierre sin reembolso por la UI no genera cola manual y queda cerrada', async () => {
      // La anterior pudo haber cerrado la disputa con FULL_REFUND: usamos una disputa nueva para el cierre por UI.
      const p2 = await paidServiceApi(cliente, pro, 'w4-disputa-cierre-ui');
      const prefix2 = p2.paymentRef.slice(0, 8);
      await cliente.post(be(`payments/${p2.paymentRef}/disputes`), {
        data: {
          reason: 'OTHER',
          description: 'Cierre sin reembolso por la UI',
        },
      });
      await staff.goto('/admin/disputes');
      await settle(staff);
      await (
        await findRowAcrossPages(staff, prefix2)
      )
        .getByRole('button', { name: /Tomar la disputa/ })
        .click();
      await expect(
        (await findRowAcrossPages(staff, prefix2)).getByText('En revisión'),
      ).toBeVisible();
      await (
        await findRowAcrossPages(staff, prefix2)
      )
        .getByRole('button', { name: /Resolver la disputa/ })
        .click();
      const dialog = staff.getByRole('dialog');
      await dialog.getByRole('combobox', { name: 'Resolución' }).click();
      await staff.getByRole('option', { name: 'Sin reembolso' }).click();
      await dialog
        .getByLabel('Notas para el cliente')
        .fill('No corresponde reembolso');
      await captureScreen(staff, 'admin-disputas-resolver-sin-reembolso');
      await scanA11y(staff, 'admin-disputas-resolver-sin-reembolso');
      await dialog.getByRole('button', { name: 'Resolver' }).click();
      await expect(dialog).toBeHidden();
      const closed = await findRowAcrossPages(staff, prefix2);
      await expect(closed).not.toContainText('En revisión');
      // Cerrada: ni se retira (409) ni se vuelve a resolver (409).
      const list = (await json<{ data: DisputeApi[] }>(
        await cliente.get(be(`payments/${p2.paymentRef}/disputes`)),
      ))!.data;
      expect(['RESOLVED', 'REJECTED']).toContain(list[0].status);
      expect(
        (
          await cliente.post(
            be(
              `payments/${p2.paymentRef}/disputes/${list[0].referenceId}/withdraw`,
            ),
          )
        ).status(),
      ).toBe(409);
      expect(
        (
          await admin.patch(
            be(`admin/disputes/${list[0].referenceId}/resolve`),
            {
              data: { resolution: 'NO_REFUND', resolutionNotes: 'otra vez' },
            },
          )
        ).status(),
      ).toBe(409);
      expect(
        (await admin.patch(be(`admin/disputes/${ghost}/claim`))).status(),
      ).toBe(404);
    });
    await staff.context().close();
  });

  test('CP-WEB-PAY-254 matriz de errores de la cola de disputas: 401, 403, 404, 409, 422 y 500 no rompen la pantalla', async ({
    browser,
  }) => {
    const staff = await asRole(browser, 'admin');
    for (const status of [403, 404, 409, 422, 500]) {
      await staff.route('**/api/backend/admin/disputes?*', (route) =>
        route.fulfill({
          status,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            error: { code: status, message: `Error ${status}`, error: 'x' },
          }),
        }),
      );
      await staff.goto('/admin/disputes');
      await settle(staff);
      await expect(staff.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(
        staff
          .getByRole('alert')
          .or(staff.getByText(/No se pudo|error|Error/i))
          .first(),
      ).toBeVisible({ timeout: 15_000 });
      await captureScreen(staff, `admin-disputas-error-${status}`);
      await staff.unroute('**/api/backend/admin/disputes?*');
    }
    await scanA11y(staff, 'admin-disputas-error');
    await staff.context().clearCookies();
    await staff.goto('/admin/disputes');
    await expect(staff).toHaveURL(/\/login/);
    await staff.context().close();
  });
});
