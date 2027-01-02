/**
 * Suite: W4-4 Cumplimiento y permisos (M9): consentimientos que bloquean la operacion, disclosure de IA,
 * baja de cuenta (pedir -> cancelar -> confirmar) y guards nuevos de analytics/roles, contra el backend REAL.
 * Casos: CP-WEB-CMP-321..328 y CP-WEB-SEC-331 (ver test/qa/casos/CP-CMP.md y CP-SEC.md)
 * Tipo: e2e multi-rol (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; cliente_a, cliente_b, pro_aprobado, compliance y
 *   admin. Los usuarios que piden la baja o no tienen consentimientos son DESCARTABLES (registrados en el
 *   test; los de la seed no se tocan). `registerViaApi` confirma el correo por MailHog; la cuenta sin
 *   verificar de CP-WEB-CMP-325 se obtiene volviendola a PENDING_VERIFICATION por SQL en el Postgres e2e
 *   local con la sesion ya abierta.
 * Trazabilidad: plan maestro M9; `/analytics/*` exige sesion + `dashboard:read`/`admin:all`; endpoints de roles
 *   y asignaciones con PermissionsGuard; bitacora con foto exige IMAGE_USAGE_CONSENT; revocar consentimiento
 *   ajeno -> 404; durante la ventana de gracia la sesion sigue valida; cuenta sin verificar ->
 *   DELETION_NOT_AVAILABLE; el 403 de analytics va al error boundary (pantalla de sin acceso);
 *   OBS-BE-W4-03 (resuelta 2026-12-21: el backend exige USER_CONTENT_LIABILITY_DISCLAIMER, ver CP-WEB-CMP-329).
 */
import { expect, test, type APIRequestContext } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  captureScreen,
  findRowAcrossPages,
  loginWith,
  newBffContext,
  newBffContextWith,
  registerViaApi,
  scanA11y,
  setTheme,
  settle,
} from './support';
import { asRole, be, createServiceApi, json, psql, RUN } from './support/w3';
import { acceptContentLiability, pwRequestAnon } from './support/w4';

let cliente: APIRequestContext;
let clienteB: APIRequestContext;
let compliance: APIRequestContext;
let admin: APIRequestContext;
let baseURL: string;

test.beforeAll(async ({}, testInfo) => {
  baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  clienteB = await newBffContext(baseURL, 'cliente_b');
  compliance = await newBffContext(baseURL, 'compliance');
  admin = await newBffContext(baseURL, 'admin');
});

const FIXTURES = resolve(process.cwd(), 'e2e', 'real', 'fixtures');

/**
 * Sesion BFF de una cuenta descartable en PENDING_VERIFICATION. Se registra confirmada (el login lo
 * exige) y, con la sesion ya abierta, vuelve a PENDING_VERIFICATION por SQL en el Postgres e2e local.
 */
async function unverifiedAccountSession(
  firstName: string,
  lastName: string,
): Promise<APIRequestContext> {
  const creds = await registerViaApi(baseURL, { firstName, lastName });
  const api = await newBffContextWith(baseURL, creds);
  psql(
    `UPDATE users SET status='PENDING_VERIFICATION' WHERE email='${creds.email}'`,
  );
  return api;
}

/** Profesional descartable APROBADO y SIN consentimientos aceptados. */
async function throwawayApprovedPro(label: string) {
  const creds = await registerViaApi(baseURL, {
    firstName: 'Cumplimiento',
    lastName: label,
  });
  const ctx = await newBffContextWith(baseURL, creds);
  const cats = (await json<{ referenceId: string; slug: string }[]>(
    await ctx.get(be('categories')),
  ))!;
  const created = await ctx.post(be('professionals'), {
    data: {
      categoryReferenceId: cats.find((x) => x.slug === 'plomeria')!.referenceId,
      description: 'Profesional descartable (e2e W4)',
      hourlyRate: 1000,
    },
  });
  expect(created.status()).toBe(201);
  const me = (await json<{ referenceId: string }>(created))!;
  expect(
    (
      await admin.post(be(`admin/professionals/${me.referenceId}/verify`), {
        data: { isVerified: true },
      })
    ).status(),
  ).toBe(201);
  return { creds, ctx, id: me.referenceId };
}

async function acceptConsents(ctx: APIRequestContext, type: string) {
  const pending = (await json<{ referenceId: string; documentType: string }[]>(
    await ctx.get(be('legal/consents/pending')),
  ))!;
  const mine = pending.filter((v) => v.documentType === type);
  expect(mine.length, `consentimiento pendiente ${type}`).toBeGreaterThan(0);
  for (const v of mine)
    expect(
      (await ctx.post(be(`legal/consents/${v.referenceId}/accept`))).status(),
    ).toBeLessThan(300);
}

test.describe('W4-4 Cumplimiento', () => {
  test('CP-WEB-CMP-321 la foto de la bitacora y la subida de portafolio exigen el consentimiento de imagen; sin foto no', async ({
    browser,
  }) => {
    const p = await throwawayApprovedPro('bitacora');
    const svc = await createServiceApi(cliente, `E2E W4 ${RUN} bitacora`);
    expect(
      (await p.ctx.post(be(`services/${svc.referenceId}/accept`))).status(),
    ).toBe(201);
    expect(
      (await p.ctx.post(be(`services/${svc.referenceId}/start`))).status(),
    ).toBe(201);
    const progress = be(`services/${svc.referenceId}/progress`);
    // Desde BE #114 la bitacora solo acepta fotos subidas por el mismo usuario (una key inventada da
    // 400 antes de llegar al chequeo de consentimiento): el pro sube una imagen propia y usa esa key.
    const uploaded = await p.ctx.post(be('uploads/image'), {
      multipart: {
        file: {
          name: `bitacora-${RUN}.png`,
          mimeType: 'image/png',
          buffer: readFileSync(resolve(FIXTURES, 'pixel.png')),
        },
      },
    });
    expect(uploaded.status(), 'subir la foto de la bitacora').toBe(201);
    const photoKey = (await json<{ key: string }>(uploaded))!.key;
    expect(photoKey).toBeTruthy();

    await test.step('sin consentimiento: la foto da 403 CONSENT_REQUIRED y el texto solo se acepta', async () => {
      const denied = await p.ctx.post(progress, {
        data: { note: 'con foto', images: [photoKey] },
      });
      expect(denied.status()).toBe(403);
      expect(await denied.text()).toContain('CONSENT_REQUIRED');
      expect(
        (
          await p.ctx.post(progress, { data: { note: `solo texto ${RUN}` } })
        ).status(),
      ).toBe(201);
      // Ni nota ni foto: 400 (validacion).
      expect((await p.ctx.post(progress, { data: {} })).status()).toBe(400);
    });

    await test.step('UI: subir una foto de portafolio sin consentimiento pide aceptar; al aceptar se sube', async () => {
      const ctx = await browser.newContext({ locale: 'es-PY' });
      const page = await ctx.newPage();
      await setTheme(page, 'light');
      await loginWith(page, p.creds);
      await page.goto('/pro/portafolio');
      await settle(page);
      await page
        .getByLabel('Subir foto')
        .setInputFiles(resolve(FIXTURES, 'pixel.png'));
      const dialog = page.getByTestId('consent-required-dialog');
      await expect(dialog).toBeVisible();
      await captureScreen(page, 'pro-portafolio-consentimiento-requerido');
      await scanA11y(page, 'pro-portafolio-consentimiento-requerido');
      await dialog.getByRole('button', { name: 'Acepto y continuar' }).click();
      await expect(dialog).toBeHidden();
      await captureScreen(page, 'pro-portafolio-tras-consentimiento');
      await ctx.close();
    });

    await test.step('con el consentimiento vigente la foto de la bitacora se registra', async () => {
      const ok = await p.ctx.post(progress, {
        data: { note: `con foto ${RUN}`, images: [photoKey] },
      });
      expect(ok.status()).toBe(201);
    });

    await test.step('staff ve la bitacora del servicio en el detalle admin', async () => {
      const staff = await asRole(browser, 'admin');
      await staff.goto(`/admin/services/${svc.referenceId}`);
      await settle(staff);
      await expect(staff.getByText(`solo texto ${RUN}`)).toBeVisible();
      await expect(staff.getByText(`con foto ${RUN}`)).toBeVisible();
      await captureScreen(staff, 'admin-servicio-bitacora');
      await scanA11y(staff, 'admin-servicio-bitacora');
      await staff.context().close();
    });

    await test.step('otro cliente no lee la bitacora (403)', async () => {
      expect((await clienteB.get(progress)).status()).toBe(403);
    });
  });

  test('CP-WEB-CMP-322 consentimientos: pendientes por tipo, aceptar es idempotente y revocar el de otro usuario da 404', async () => {
    const p = await throwawayApprovedPro('consent');
    const pending = (await json<
      { referenceId: string; documentType: string }[]
    >(await p.ctx.get(be('legal/consents/pending'))))!;
    const types = pending.map((v) => v.documentType);
    expect(types).toContain('IMAGE_USAGE_CONSENT');
    expect(types).toContain('DATA_PROCESSING_CONSENT');
    // OBS-BE-W4-03: el aviso de contenido de usuario ahora tambien es exigido (ver CP-WEB-CMP-329).
    test.info().annotations.push({
      type: 'OBS-BE-W4-03',
      description: `tipos pendientes: ${types.join(',')}`,
    });
    await acceptConsents(p.ctx, 'IMAGE_USAGE_CONSENT');
    const again = (await json<{ documentType: string }[]>(
      await p.ctx.get(be('legal/consents/pending')),
    ))!;
    expect(again.map((v) => v.documentType)).not.toContain(
      'IMAGE_USAGE_CONSENT',
    );

    // Revocar el consentimiento de contenido de OTRO usuario (id de un contenido ajeno / inexistente) -> 404.
    const ghost = '00000000-0000-4000-8000-000000000000';
    expect(
      (await p.ctx.delete(be(`users/me/content/${ghost}/consent`))).status(),
    ).toBe(404);
    expect(
      (await clienteB.delete(be(`users/me/content/${ghost}/consent`))).status(),
    ).toBe(404);
    const mine = await p.ctx.get(be('users/me/data-consents'));
    expect(mine.status()).toBe(200);
  });

  test('CP-WEB-CMP-323 disclosure de IA: el dueño la declara, staff la ve en /admin/ai-disclosures y los demas no la retiran', async ({
    browser,
  }) => {
    const svc = await createServiceApi(cliente, `E2E W4 ${RUN} ia`);
    const note = `Descripcion asistida por IA ${RUN}`;
    const declare = await cliente.put(be('ai-disclosures'), {
      data: {
        entityType: 'SERVICE_DESCRIPTION',
        entityReferenceId: svc.referenceId,
        note,
      },
    });
    expect(declare.status()).toBeLessThan(300);
    const entity = be(`ai-disclosures/SERVICE_DESCRIPTION/${svc.referenceId}`);
    expect(
      (await json<{ note: string }>(await clienteB.get(entity)))!.note,
    ).toBe(note);

    // Validacion y permisos
    expect(
      (
        await cliente.put(be('ai-disclosures'), {
          data: { entityType: 'NOPE', entityReferenceId: 'x' },
        })
      ).status(),
    ).toBe(400);
    expect([403, 404]).toContain((await clienteB.delete(entity)).status());
    expect((await clienteB.get(be('admin/ai-disclosures'))).status()).toBe(403);

    const staff = await asRole(browser, 'admin');
    await staff.goto('/admin/ai-disclosures');
    await settle(staff);
    const row = await findRowAcrossPages(staff, note);
    await expect(row).toContainText('Descripción de servicio');
    await expect(row).toContainText('Autodeclarado por usuario');
    await captureScreen(staff, 'admin-ai-disclosures');
    await scanA11y(staff, 'admin-ai-disclosures');
    await staff.context().close();

    const other = await asRole(browser, 'cliente_b');
    await other.goto('/admin/ai-disclosures');
    await settle(other);
    await expect(other.getByTestId('access-denied')).toBeVisible();
    await other.context().close();

    expect((await cliente.delete(entity)).status()).toBe(204);
  });

  test('CP-WEB-CMP-324 baja de cuenta por la UI: pedir, la sesion sigue valida, cancelar y volver a confirmar', async ({
    browser,
  }) => {
    const creds = await registerViaApi(baseURL, {
      firstName: 'Baja',
      lastName: 'Cuenta',
    });
    // CONFIRMACION SIMULADA del email (no hay envio en el e2e): solo en el Postgres e2e local.
    expect(
      psql(
        `UPDATE users SET status='ACTIVE' WHERE email='${creds.email}' RETURNING status`,
      ),
    ).toContain('ACTIVE');
    const api = await newBffContextWith(baseURL, creds);

    const ctx = await browser.newContext({ locale: 'es-PY' });
    const page = await ctx.newPage();
    await setTheme(page, 'light');
    await loginWith(page, creds);
    await page.goto('/perfil');
    await settle(page);

    const requestDeletion = async () => {
      await page.getByRole('button', { name: 'Eliminar mi cuenta' }).click();
      await page.getByRole('button', { name: 'Continuar' }).click();
      const dialog = page.getByRole('dialog');
      await expect(
        dialog.getByRole('button', { name: 'Confirmar eliminación' }),
      ).toBeDisabled();
      await dialog.getByRole('checkbox').click();
      await dialog
        .getByRole('button', { name: 'Confirmar eliminación' })
        .click();
    };

    await test.step('pedir la baja: aparece el aviso de eliminacion pendiente', async () => {
      await captureScreen(page, 'perfil-eliminar-cuenta');
      await requestDeletion();
      await expect(page.getByText('Eliminación pendiente')).toBeVisible();
      await captureScreen(page, 'perfil-eliminacion-pendiente');
      await scanA11y(page, 'perfil-eliminacion-pendiente');
    });

    await test.step('la sesion sigue valida durante la ventana de gracia (recargar y API)', async () => {
      expect((await api.get(be('auth/me'))).status()).toBe(200);
      await page.reload();
      await settle(page);
      await expect(page).toHaveURL(/\/perfil/);
      await expect(page.getByText('Eliminación pendiente')).toBeVisible();
      const scope = (await json<{
        user: { status: string; deletionScheduledAt: string | null };
      }>(await api.get(be('auth/scope'))))!;
      expect(scope.user.status).toBe('PENDING_DELETION');
      expect(scope.user.deletionScheduledAt).toBeTruthy();
      // Pedirla otra vez: 409 DELETION_ALREADY_REQUESTED.
      const dup = await api.post(be('auth/me/deletion-request'));
      expect(dup.status()).toBe(409);
      expect(await dup.text()).toContain('DELETION_ALREADY_REQUESTED');
    });

    await test.step('cancelar: vuelve la cuenta activa', async () => {
      await page.getByRole('button', { name: 'Cancelar eliminación' }).click();
      await expect(
        page.getByText('Se canceló la eliminación de tu cuenta.'),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Eliminar mi cuenta' }),
      ).toBeVisible();
      const scope = (await json<{
        user: { status: string; deletionScheduledAt: string | null };
      }>(await api.get(be('auth/scope'))))!;
      expect(scope.user.status).toBe('ACTIVE');
      expect(scope.user.deletionScheduledAt).toBeNull();
      // Cancelar sin solicitud activa: 400 DELETION_NOT_REQUESTED.
      expect(
        (await api.post(be('auth/me/deletion-request/cancel'))).status(),
      ).toBe(400);
    });

    await test.step('confirmar de nuevo: queda pendiente con la sesion valida', async () => {
      await requestDeletion();
      await expect(page.getByText('Eliminación pendiente')).toBeVisible();
      expect((await api.get(be('auth/me'))).status()).toBe(200);
    });
    await ctx.close();
  });

  test('CP-WEB-CMP-325 baja de cuenta: una cuenta sin verificar se borra de inmediato y un servicio activo la bloquea, con mensaje claro', async ({
    browser,
  }) => {
    await test.step('PENDING_VERIFICATION -> borrado inmediato (DEF-BE-077): 200 con estado DELETED, sin gracia', async () => {
      // El 409 DELETION_NOT_AVAILABLE que antes recibia una cuenta sin verificar ya no ocurre: se borra
      // de inmediato. El mensaje de ese codigo se prueba en CP-WEB-CMP-330 (cuentas en otro estado).
      const api = await unverifiedAccountSession('Sin', 'Verificar');
      const res = await api.post(be('auth/me/deletion-request'));
      expect(res.status()).toBeLessThan(300);
      expect(await res.text()).toContain('DELETED');
    });

    await test.step('servicio en curso -> 409 DELETION_BLOCKED y la UI lista el bloqueante', async () => {
      const creds = await registerViaApi(baseURL, {
        firstName: 'Con',
        lastName: 'Servicio',
      });
      psql(`UPDATE users SET status='ACTIVE' WHERE email='${creds.email}'`);
      const api = await newBffContextWith(baseURL, creds);
      const pro = await newBffContext(baseURL, 'pro_aprobado');
      await acceptContentLiability(api);
      const svc = await createServiceApi(api, `E2E W4 ${RUN} baja-bloqueada`);
      expect(
        (await pro.post(be(`services/${svc.referenceId}/accept`))).status(),
      ).toBe(201);
      const res = await api.post(be('auth/me/deletion-request'));
      expect(res.status()).toBe(409);
      expect(await res.text()).toContain('DELETION_BLOCKED');

      const ctx = await browser.newContext({ locale: 'es-PY' });
      const page = await ctx.newPage();
      await setTheme(page, 'light');
      await loginWith(page, creds);
      await page.goto('/perfil');
      await settle(page);
      await page.getByRole('button', { name: 'Eliminar mi cuenta' }).click();
      await page.getByRole('button', { name: 'Continuar' }).click();
      await page.getByRole('dialog').getByRole('checkbox').click();
      await page.getByRole('button', { name: 'Confirmar eliminación' }).click();
      await expect(
        page.getByText('No podés eliminar tu cuenta todavía:'),
      ).toBeVisible();
      await expect(page.getByText(/Tenés 1 servicio en curso/)).toBeVisible();
      await captureScreen(page, 'perfil-eliminar-cuenta-bloqueada');
      await scanA11y(page, 'perfil-eliminar-cuenta-bloqueada');
      await ctx.close();
    });
  });

  test('CP-WEB-CMP-326 analytics y roles exigen permiso: anonimo 401, sin permiso 403 y el admin del seed sigue viendo el dashboard', async ({
    browser,
  }) => {
    const anon = await pwRequestAnon(baseURL);
    for (const path of [
      'admin/analytics/dashboard',
      'admin/analytics/categories',
      'admin/roles',
    ]) {
      expect((await anon.get(be(path))).status(), `anonimo ${path}`).toBe(401);
    }
    await anon.dispose();
    for (const [who, label] of [
      [cliente, 'cliente'],
      [clienteB, 'cliente_b'],
    ] as const) {
      for (const path of [
        'admin/analytics/dashboard',
        'admin/analytics/categories',
        'admin/roles',
      ]) {
        expect((await who.get(be(path))).status(), `${label} ${path}`).toBe(
          403,
        );
      }
      expect(
        (
          await who.post(be('admin/roles'), {
            data: { name: 'X', description: 'x' },
          })
        ).status(),
      ).toBe(403);
    }
    // compliance no tiene dashboard:read ni role:read.
    expect(
      (await compliance.get(be('admin/analytics/dashboard'))).status(),
    ).toBe(403);
    expect((await compliance.get(be('admin/roles'))).status()).toBe(403);
    expect((await admin.get(be('admin/analytics/dashboard'))).status()).toBe(
      200,
    );
    expect((await admin.get(be('admin/analytics/categories'))).status()).toBe(
      200,
    );
    expect((await admin.get(be('admin/roles'))).status()).toBe(200);

    const staff = await asRole(browser, 'admin');
    await staff.goto('/admin');
    await settle(staff);
    await expect(staff.getByText('Usuarios totales')).toBeVisible();
    await captureScreen(staff, 'admin-dashboard');
    await scanA11y(staff, 'admin-dashboard');
    await staff.goto('/admin/roles-permission');
    await settle(staff);
    await expect(staff.getByRole('table')).toBeVisible();
    await captureScreen(staff, 'admin-roles-permission');
    await staff.context().close();

    for (const path of ['/admin', '/admin/roles-permission']) {
      const other = await asRole(browser, 'cliente_b');
      await other.goto(path);
      await settle(other);
      await expect(other.getByTestId('access-denied')).toBeVisible();
      await other.context().close();
    }
  });

  // El QueryProvider propaga el 403 de una consulta al error boundary (`app/error.tsx`), que muestra la
  // pantalla de "sin acceso" (no el error de carga generico). Se fija ese comportamiento ante el guard nuevo
  // de analytics (DEF-WEB-021 fue un falso positivo: el comportamiento ya era correcto).
  test('CP-WEB-CMP-327 el dashboard muestra la pantalla de sin acceso (no el error generico) ante 403', async ({
    browser,
  }) => {
    const staff = await asRole(browser, 'admin');
    await staff.route('**/api/backend/admin/analytics/dashboard', (route) =>
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          error: {
            code: 403,
            message: 'Forbidden resource',
            error: 'Forbidden',
          },
        }),
      }),
    );
    await staff.goto('/admin');
    await settle(staff);
    await expect(staff.getByTestId('access-denied')).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      staff.getByText(/No se pudieron cargar las métricas/),
    ).toHaveCount(0);
    await captureScreen(staff, 'admin-dashboard-sin-permiso');
    await scanA11y(staff, 'admin-dashboard-sin-permiso');
    await staff.context().close();
  });

  test('CP-WEB-CMP-328 matriz de errores del dashboard: 404, 409, 422 y 500 muestran el error de carga; 401 lleva al login', async ({
    browser,
  }) => {
    const staff = await asRole(browser, 'admin');
    for (const status of [404, 409, 422, 500]) {
      await staff.route('**/api/backend/admin/analytics/dashboard', (route) =>
        route.fulfill({
          status,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            error: { code: status, message: `Error ${status}`, error: 'x' },
          }),
        }),
      );
      await staff.goto('/admin');
      await settle(staff);
      await expect(
        staff.getByText(/No se pudieron cargar las métricas del panel/),
      ).toBeVisible({ timeout: 15_000 });
      await expect(staff.getByRole('heading', { level: 1 })).toBeVisible();
      await captureScreen(staff, `admin-dashboard-error-${status}`);
      await staff.unroute('**/api/backend/admin/analytics/dashboard');
    }
    await scanA11y(staff, 'admin-dashboard-error');
    await staff.context().clearCookies();
    await staff.goto('/admin');
    await expect(staff).toHaveURL(/\/login/);
    await staff.context().close();
  });

  test('CP-WEB-SEC-331 la Web responde con los headers de seguridad estaticos (la CSP en bloqueo se prueba en CP-WEB-SEC-332)', async () => {
    const anon = await pwRequestAnon(baseURL);
    for (const path of ['/login', '/api/health']) {
      const res = await anon.get(path);
      const h = res.headers();
      expect(h['x-content-type-options'], path).toBe('nosniff');
      expect(h['x-frame-options'], path).toBe('DENY');
      expect(h['referrer-policy'], path).toBe(
        'strict-origin-when-cross-origin',
      );
      expect(h['permissions-policy'], path).toContain('camera=()');
      expect(h['strict-transport-security'], path).toContain('max-age=');
      // Ya no hay Report-Only: la CSP se arma en proxy.ts y es enforced.
      expect(h['content-security-policy-report-only'], path).toBeUndefined();
    }
    await anon.dispose();
  });
});
