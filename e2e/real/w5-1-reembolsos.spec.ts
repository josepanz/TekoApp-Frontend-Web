/**
 * Suite: solicitud de reembolso del pagador y decisión del staff (rechazar y aprobar), contra el
 * backend REAL con la pasarela fake.
 * Casos: CP-WEB-PAY-511..512 (ver test/qa/casos/CP-PAY.md)
 * Tipo: e2e multi-rol (+ a11y + captura)   Prioridad: P0
 * Precondiciones: stack e2e del Backend arriba y sembrado; cliente_a, pro_aprobado y admin. El pago
 *   COMPLETED se prepara por API. Ubicaciones: `/mis-pagos/[id]` y `/admin/refund-requests`.
 * Trazabilidad: openspec/decisions.md (solicitudes de reembolso).
 */
import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { captureScreen, newBffContext, scanA11y, settle } from './support';
import { asRole, be, json } from './support/w3';
import { paidServiceApi } from './support/w3b';

let cliente: APIRequestContext;
let pro: APIRequestContext;

test.beforeAll(async ({}, testInfo) => {
  const baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  pro = await newBffContext(baseURL, 'pro_aprobado');
});

async function solicitarUi(page: Page, paymentRef: string, reason: string) {
  await page.goto(`/mis-pagos/${paymentRef}`);
  await settle(page);
  await page.getByRole('button', { name: 'Solicitar reembolso' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('¿Por qué pedís el reembolso?').fill(reason);
  await dialog.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.getByText(reason)).toBeVisible();
  await expect(page.getByText('Pendiente', { exact: true })).toBeVisible();
}

const requestRefOf = async (paymentRef: string) =>
  (await json<{
    data: { referenceId: string; paymentReferenceId: string }[];
  }>(await cliente.get(be('refund-requests/me?pageSize=100'))))!.data.find(
    (r) => r.paymentReferenceId === paymentRef,
  )!.referenceId;

async function decidirUi(
  page: Page,
  requestRef: string,
  action: 'Aprobar' | 'Rechazar',
  reason: string,
) {
  await page.goto(`/admin/refund-requests/${requestRef}`);
  await settle(page);
  await page.getByRole('button', { name: action }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: action }).click();
  await expect(
    dialog.getByText('Escribí al menos 10 caracteres'),
  ).toBeVisible();
  await dialog.getByLabel('Motivo de la decisión').fill(reason);
  await dialog.getByRole('button', { name: action }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(reason)).toBeVisible();
}

test.describe('W5-1 Solicitudes de reembolso', () => {
  test('CP-WEB-PAY-511 el cliente solicita y el staff rechaza con motivo', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'reembolso-rechazo');
    const client = await asRole(browser, 'cliente_a');
    await solicitarUi(client, p.paymentRef, 'El trabajo quedó sin terminar');
    await captureScreen(client, 'mis-pagos-detalle-reembolso-pendiente');
    await scanA11y(client, 'mis-pagos-detalle-reembolso-pendiente');

    const staff = await asRole(browser, 'admin');
    await staff.goto('/admin/refund-requests');
    await settle(staff);
    await captureScreen(staff, 'admin-refund-requests');
    await scanA11y(staff, 'admin-refund-requests');
    await decidirUi(
      staff,
      await requestRefOf(p.paymentRef),
      'Rechazar',
      'El servicio figura completado',
    );
    await expect(staff.getByText('Rechazada', { exact: true })).toBeVisible();

    await client.reload();
    await expect(
      client.getByText(/El servicio figura completado/),
    ).toBeVisible();
    await client.context().close();
    await staff.context().close();
  });

  test('CP-WEB-PAY-512 el staff aprueba y el pago queda reembolsado', async ({
    browser,
  }) => {
    const p = await paidServiceApi(cliente, pro, 'reembolso-aprobado');
    const client = await asRole(browser, 'cliente_a');
    await solicitarUi(client, p.paymentRef, 'El profesional no se presentó');

    const staff = await asRole(browser, 'admin');
    await decidirUi(
      staff,
      await requestRefOf(p.paymentRef),
      'Aprobar',
      'Verificado con el profesional',
    );
    await expect(staff.getByText('Aprobada', { exact: true })).toBeVisible();
    await captureScreen(staff, 'admin-refund-request-aprobada');
    await scanA11y(staff, 'admin-refund-request-aprobada');

    await client.reload();
    await expect(client.getByText('Aprobada', { exact: true })).toBeVisible();
    await expect(
      client.getByText('Reembolsado', { exact: true }),
    ).toBeVisible();
    await client.context().close();
    await staff.context().close();
  });
});
