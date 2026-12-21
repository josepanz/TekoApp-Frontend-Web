/**
 * Suite: W4-5 Decisiones del backlog W4 (A.3, A.6, OBS-WEB-W4-02/03, consentimiento de contenido)
 * contra el backend REAL con los contratos de `fix/w4-backlog-decisiones`.
 * Casos: CP-WEB-RAT-308, CP-WEB-RAT-309, CP-WEB-CMP-329, CP-WEB-CMP-330, CP-WEB-SEC-332
 * Tipo: e2e multi-rol (+ captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado (el seed deja el aviso de contenido
 *   publicado y aceptado por los usuarios fixture); los usuarios nuevos NO lo tienen aceptado.
 * Trazabilidad: A.3 (admin sin "Eliminar"), A.6 (CSP en bloqueo), OBS-WEB-W4-02 (editar la calificación),
 *   OBS-WEB-W4-03 (DELETION_NOT_AVAILABLE), consentimiento USER_CONTENT_LIABILITY_DISCLAIMER.
 */
import { expect, test, type APIRequestContext } from '@playwright/test';
import {
  captureScreen,
  loginWith,
  newBffContext,
  newBffContextWith,
  registerViaApi,
  setTheme,
  settle,
} from './support';
import {
  asRole,
  be,
  completeServiceApi,
  createServiceApi,
  json,
  psql,
  RUN,
  solicitarUi,
} from './support/w3';
import { acceptContentLiability } from './support/w4';

let pro: APIRequestContext;
let baseURL: string;
let proUserRef: string;

test.beforeAll(async ({}, testInfo) => {
  baseURL = String(testInfo.project.use.baseURL);
  pro = await newBffContext(baseURL, 'pro_aprobado');
  proUserRef = (await json<{ user: { referenceId: string } }>(
    await pro.get(be('professionals/me')),
  ))!.user.referenceId;
});

/** Usuario nuevo (sin el aviso de contenido aceptado) con sesión por API y por UI. */
async function freshUser(label: string) {
  const creds = await registerViaApi(baseURL, {
    firstName: label,
    lastName: RUN.slice(0, 6),
  });
  return { creds, ctx: await newBffContextWith(baseURL, creds) };
}

/** Quita el consentimiento de contenido: simula un usuario que aún no lo aceptó (no hay API para revocar). */
function revokeLiability(email: string) {
  psql(
    `DELETE FROM user_consents WHERE user_id=(SELECT id FROM users WHERE email='${email}') AND legal_document_version_id IN (SELECT id FROM legal_document_versions WHERE document_type='USER_CONTENT_LIABILITY_DISCLAIMER')`,
  );
}

test.describe('W4-5 Decisiones del backlog', () => {
  test('CP-WEB-CMP-329 crear un servicio sin el aviso de contenido aceptado: el backend da 403 CONSENT_REQUIRED y la UI pide la aceptación y continúa', async ({
    browser,
  }) => {
    const u = await freshUser('Consiente');

    await test.step('API: POST /services sin aceptar da 403 CONSENT_REQUIRED', async () => {
      const res = await u.ctx.post(be('services'), { data: {} });
      expect(res.status()).toBe(403);
      expect(await res.text()).toContain('CONSENT_REQUIRED');
    });

    const ctx = await browser.newContext({ locale: 'es-PY' });
    const page = await ctx.newPage();
    await setTheme(page, 'light');
    await loginWith(page, u.creds);
    const title = `E2E consentimiento ${RUN}`;

    await test.step('UI: al solicitar aparece el diálogo con el enlace al documento', async () => {
      await page.goto('/solicitar');
      await settle(page);
      await page.getByLabel('Título').fill(title);
      await page.getByLabel('Descripción').fill('Pérdida de agua (e2e)');
      await page.getByLabel('Categoría').click();
      await page.getByRole('option', { name: 'Plomería' }).click();
      await page.getByLabel('Tipo de servicio').click();
      await page.getByRole('option').first().click();
      await page.getByLabel('Dirección').fill('Av. España 1234, Asunción');
      await page.getByRole('button', { name: 'Solicitar profesional' }).click();
      const dialog = page.getByTestId('consent-required-dialog');
      await expect(dialog).toBeVisible();
      await expect(
        dialog.getByText('Responsabilidad por contenido del usuario'),
      ).toBeVisible();
      await expect(
        dialog.getByRole('link', { name: /Leer el documento/ }),
      ).toHaveAttribute('href', /.+/);
      await captureScreen(page, 'solicitar-consentimiento-contenido');
      // Bloqueo: sin aceptar no se creó el servicio.
      const mine = await json<{ title: string }[]>(
        await u.ctx.get(be('services/my-services?role=client')),
      );
      expect(mine?.some((s) => s.title === title) ?? false).toBe(false);
    });

    await test.step('UI: al aceptar se crea el servicio y ya no vuelve a pedirse', async () => {
      await page.getByRole('button', { name: 'Acepto y continuar' }).click();
      await expect(page).toHaveURL('/mis-servicios');
      await expect(page.getByRole('cell', { name: title })).toBeVisible();
      const pending = await json<{ documentType: string }[]>(
        await u.ctx.get(be('legal/consents/pending')),
      );
      expect(
        pending?.some(
          (v) => v.documentType === 'USER_CONTENT_LIABILITY_DISCLAIMER',
        ) ?? false,
      ).toBe(false);
      // Otro servicio ya no pide nada.
      await solicitarUi(page, `${title} bis`);
    });
    await ctx.close();
  });

  test('CP-WEB-RAT-308 calificar pide el aviso, el autor edita su calificación dentro de la ventana y "Calificar" desaparece', async ({
    browser,
  }) => {
    const u = await freshUser('Edita');
    await acceptContentLiability(u.ctx);
    const svc = await createServiceApi(u.ctx, `E2E W4 ${RUN} editar-ui`);
    await completeServiceApi(pro, svc.referenceId);
    revokeLiability(u.creds.email);

    await test.step('API: POST /ratings sin el aviso da 403 CONSENT_REQUIRED', async () => {
      const res = await u.ctx.post(be('ratings'), {
        data: {
          professionalId: proUserRef,
          serviceRequestId: svc.referenceId,
          type: 'CLIENT_TO_PROFESSIONAL',
          rating: 4,
        },
      });
      expect(res.status()).toBe(403);
      expect(await res.text()).toContain('CONSENT_REQUIRED');
    });

    const ctx = await browser.newContext({ locale: 'es-PY' });
    const page = await ctx.newPage();
    await setTheme(page, 'light');
    await loginWith(page, u.creds);
    await page.goto('/mis-servicios');
    await settle(page);
    const row = page.getByRole('row').filter({ hasText: svc.title });

    await test.step('UI: calificar abre el consentimiento y, al aceptar, envía la calificación', async () => {
      await row.getByRole('button', { name: 'Calificar profesional' }).click();
      await page.getByLabel('Calificación (1-5)').fill('4');
      await page.getByRole('button', { name: 'Enviar calificación' }).click();
      const consent = page.getByTestId('consent-required-dialog');
      await expect(consent).toBeVisible();
      await consent.getByRole('button', { name: 'Acepto y continuar' }).click();
      await expect(row.getByTestId('my-service-rating')).toContainText('4.0');
      await expect(
        row.getByRole('button', { name: 'Calificar profesional' }),
      ).toHaveCount(0);
    });

    await test.step('UI: editar la calificación (PATCH) y verla actualizada', async () => {
      await row.getByRole('button', { name: 'Editar calificación' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel('Calificación (1-5)').fill('2');
      await dialog.getByLabel('Comentario (opcional)').fill(`editado ${RUN}`);
      await captureScreen(page, 'mis-servicios-editar-calificacion');
      await dialog.getByRole('button', { name: 'Guardar cambios' }).click();
      await expect(row.getByTestId('my-service-rating')).toContainText('2.0');
      const ratings = await json<{ rating: number; review: string | null }[]>(
        await u.ctx.get(be(`ratings/service/${svc.referenceId}`)),
      );
      expect(ratings).toHaveLength(1);
      expect(ratings![0]).toMatchObject({
        rating: 2,
        review: `editado ${RUN}`,
      });
    });

    await test.step('API: el PATCH devuelve userName y professionalName resueltos', async () => {
      const [rating] = (await json<{ referenceId: string }[]>(
        await u.ctx.get(be(`ratings/service/${svc.referenceId}`)),
      ))!;
      const patch = await u.ctx.patch(be(`ratings/${rating.referenceId}`), {
        data: { rating: 3 },
      });
      expect(patch.status()).toBe(200);
      const body = (await json<{
        userName: string | null;
        professionalName: string | null;
      }>(patch))!;
      expect(body.userName).toBeTruthy();
      expect(body.professionalName).toBeTruthy();
    });

    await test.step('fuera de la ventana de 24 h queda de solo lectura', async () => {
      psql(
        `UPDATE ratings SET created_at = now() - interval '25 hours' WHERE service_id=(SELECT id FROM services WHERE reference_id='${svc.referenceId}')`,
      );
      await page.reload();
      await settle(page);
      const again = page.getByRole('row').filter({ hasText: svc.title });
      await expect(again.getByText('Ya no se puede editar')).toBeVisible();
      await expect(
        again.getByRole('button', { name: 'Editar calificación' }),
      ).toHaveCount(0);
    });
    await ctx.close();
  });

  test('CP-WEB-RAT-309 el admin no ve "Eliminar" en /admin/ratings (el backend solo deja borrar al autor: admin 403)', async ({
    browser,
  }) => {
    const admin = await newBffContext(baseURL, 'admin');
    const u = await freshUser('Borra');
    await acceptContentLiability(u.ctx);
    const svc = await createServiceApi(u.ctx, `E2E W4 ${RUN} sin-eliminar`);
    await completeServiceApi(pro, svc.referenceId);
    const created = await u.ctx.post(be('ratings'), {
      data: {
        professionalId: proUserRef,
        serviceRequestId: svc.referenceId,
        type: 'CLIENT_TO_PROFESSIONAL',
        rating: 5,
        comment: `sin eliminar ${RUN}`,
      },
    });
    expect(created.status()).toBe(201);
    const r = (await json<{ referenceId: string }>(created))!;

    const page = await asRole(browser, 'admin');
    await page.goto('/admin/ratings');
    await settle(page);
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Eliminar' })).toHaveCount(0);
    await expect(
      page.getByRole('checkbox', { name: 'Seleccionar fila' }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('columnheader', { name: 'Acciones' }),
    ).toHaveCount(0);
    await captureScreen(page, 'admin-ratings-sin-eliminar');
    // Contrato que motivó la decisión: el admin recibe 403, el autor puede (204).
    expect((await admin.delete(be(`ratings/${r.referenceId}`))).status()).toBe(
      403,
    );
    expect((await u.ctx.delete(be(`ratings/${r.referenceId}`))).status()).toBe(
      204,
    );
    await page.context().close();
  });

  test('CP-WEB-CMP-330 baja de cuenta: DELETION_NOT_AVAILABLE muestra un mensaje específico, no el genérico', async ({
    browser,
  }) => {
    const u = await freshUser('NoDisponible');
    const ctx = await browser.newContext({ locale: 'es-PY' });
    const page = await ctx.newPage();
    await setTheme(page, 'light');
    await loginWith(page, u.creds);
    // Una cuenta bloqueada no puede mantener sesión (el backend la rechaza), así que el 409 se
    // simula en la red; el contrato real del código está cubierto en CP-WEB-CMP-325.
    await page.route('**/api/backend/auth/me/deletion-request', (route) =>
      route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          error: {
            code: 409,
            message:
              'Solo una cuenta activa o sin verificar puede solicitar el borrado',
            error: 'Conflict',
            errorCode: 'DELETION_NOT_AVAILABLE',
            timestamp: new Date().toISOString(),
            path: '/auth/me/deletion-request',
          },
        }),
      }),
    );
    await page.goto('/perfil');
    await settle(page);
    await page.getByRole('button', { name: 'Eliminar mi cuenta' }).click();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('dialog').getByRole('checkbox').click();
    await page.getByRole('button', { name: 'Confirmar eliminación' }).click();
    await expect(
      page.getByText(
        'Solo una cuenta activa o sin verificar puede pedir la baja',
      ),
    ).toBeVisible();
    await expect(
      page.getByText('No se pudo procesar la solicitud. Intentá de nuevo.'),
    ).toHaveCount(0);
    await captureScreen(
      page,
      'perfil-eliminar-cuenta-no-disponible-especifico',
    );
    await ctx.close();
  });

  test('CP-WEB-SEC-332 la CSP responde en modo bloqueo, con el origen del backend en connect-src y sin unsafe-eval', async ({
    request,
  }) => {
    const res = await request.get('/login');
    const csp = res.headers()['content-security-policy'];
    expect(csp, 'Content-Security-Policy enforced').toBeTruthy();
    expect(
      res.headers()['content-security-policy-report-only'],
    ).toBeUndefined();
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toMatch(/connect-src [^;]*ws:\/\/localhost:3100/);
    expect(csp).not.toContain('unsafe-eval');
  });
});
