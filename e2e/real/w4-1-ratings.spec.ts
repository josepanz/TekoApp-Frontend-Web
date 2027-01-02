/**
 * Suite: W4-1 Calificaciones (M7): crear, ver, editar, anonimato sin identidad, IDOR y matriz de errores
 * contra el backend REAL con los contratos W4 (409 duplicada, solo partes de un servicio COMPLETED,
 * anonima sin autor en ningun endpoint, borrada deja de ser visible, PATCH con comment sin 500).
 * Casos: CP-WEB-RAT-301..307 (ver test/qa/casos/CP-RAT.md)
 * Tipo: e2e multi-rol (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; cliente_a, cliente_b, pro_aprobado y admin.
 *   El servicio COMPLETED se prepara por API. Ubicaciones: `/mis-servicios` (cliente), `/pro/calificaciones`
 *   (profesional) y `/admin/ratings` (staff). `serviceRequestId` = Services.referenceId.
 * Trazabilidad: plan maestro M7; DEF-WEB-022 (el dialogo de calificar no ofrecia el modo anonimo);
 *   observaciones de backend OBS-BE-W4-01 (PATCH devuelve userName/professionalName en null).
 */
import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import {
  captureScreen,
  findRowAcrossPages,
  newBffContext,
  scanA11y,
  settle,
} from './support';
import {
  asRole,
  be,
  completeServiceApi,
  createServiceApi,
  json,
  myProfessionalRef,
  RUN,
} from './support/w3';

let cliente: APIRequestContext;
let clienteB: APIRequestContext;
let pro: APIRequestContext;
let admin: APIRequestContext;
let proUserRef: string;

test.beforeAll(async ({}, testInfo) => {
  const baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  clienteB = await newBffContext(baseURL, 'cliente_b');
  pro = await newBffContext(baseURL, 'pro_aprobado');
  admin = await newBffContext(baseURL, 'admin');
  // `professionalId` de POST /ratings es el referenceId del USUARIO del profesional.
  proUserRef = (await json<{ user: { referenceId: string } }>(
    await pro.get(be('professionals/me')),
  ))!.user.referenceId;
  void myProfessionalRef;
});

interface RatingApi {
  referenceId: string;
  userReferenceId: string | null;
  createdBy: string | null;
  lastChangedBy: string | null;
  isAnonymous: boolean;
  rating: number;
  review: string | null;
}

interface ReviewApi {
  review: string | null;
  user?: {
    email?: string;
    phoneNumber?: string;
    firstName: string;
  } | null;
}

async function completedService(label: string) {
  const svc = await createServiceApi(cliente, `E2E W4 ${RUN} ${label}`);
  await completeServiceApi(pro, svc.referenceId);
  return svc;
}

const rateBody = (serviceRef: string, extra: Record<string, unknown> = {}) => ({
  professionalId: proUserRef,
  serviceRequestId: serviceRef,
  type: 'CLIENT_TO_PROFESSIONAL',
  rating: 4,
  comment: `comentario ${RUN}`,
  isAnonymous: false,
  ...extra,
});

/** Abre el dialogo de calificar de la fila del servicio en `/mis-servicios`. */
async function openRateDialog(page: Page, title: string) {
  await page.goto('/mis-servicios');
  await settle(page);
  const row = page.getByRole('row').filter({ hasText: title });
  await row.getByRole('button', { name: 'Calificar profesional' }).click();
  return page.getByRole('dialog');
}

test.describe('W4-1 Calificaciones', () => {
  test('CP-WEB-RAT-301 el cliente califica desde la UI, el profesional ve la resena con el nombre, la UI pasa a editar y la duplicada da 409 con mensaje', async ({
    browser,
  }) => {
    const svc = await completedService('ui-crear');
    const comment = `Muy buen trabajo ${RUN}`;
    const page = await asRole(browser, 'cliente_a');

    const dialog = await openRateDialog(page, svc.title);
    await captureScreen(page, 'mis-servicios-calificar');
    await scanA11y(page, 'mis-servicios-calificar');
    await dialog.getByLabel('Calificación (1-5)').fill('5');
    await dialog.getByLabel('Comentario (opcional)').fill(comment);
    await dialog.getByRole('button', { name: 'Enviar calificación' }).click();
    await expect(page.getByText('Calificación enviada')).toBeVisible();

    await test.step('el backend la registro con autoria visible (no anonima)', async () => {
      const list = (await json<RatingApi[]>(
        await cliente.get(be(`ratings/service/${svc.referenceId}`)),
      ))!;
      expect(list).toHaveLength(1);
      expect(list[0].isAnonymous).toBe(false);
      expect(list[0].rating).toBe(5);
    });

    await test.step('ya calificada: la UI ofrece "Editar" en vez de "Calificar" y la duplicada por API da 409 con mensaje', async () => {
      await page.goto('/mis-servicios');
      await settle(page);
      const row = page.getByRole('row').filter({ hasText: svc.title });
      await expect(row.getByTestId('my-service-rating')).toContainText('5.0');
      await expect(
        row.getByRole('button', { name: 'Calificar profesional' }),
      ).toHaveCount(0);
      await captureScreen(page, 'mis-servicios-calificada');
      const again = await cliente.post(be('ratings'), {
        data: rateBody(svc.referenceId),
      });
      expect(again.status()).toBe(409);
      expect(await again.text()).toContain('Ya has calificado este servicio');
    });

    await test.step('el profesional la ve en /pro/calificaciones con el nombre del cliente', async () => {
      const proPage = await asRole(browser, 'pro_aprobado');
      await proPage.goto('/pro/calificaciones');
      await settle(proPage);
      const row = await findRowAcrossPages(proPage, comment);
      await expect(row).toContainText('Cliente A');
      await captureScreen(proPage, 'pro-calificaciones');
      await scanA11y(proPage, 'pro-calificaciones');
      await proPage.context().close();
    });
    await page.context().close();
  });

  // DEF-WEB-022: el dialogo no tenia la opcion de calificar de forma anonima (isAnonymous iba fijo en false).
  test('CP-WEB-RAT-302 calificacion anonima: la UI la envia anonima y no expone la identidad en pantalla ni en las respuestas que consume', async ({
    browser,
  }) => {
    const svc = await completedService('ui-anonima');
    const comment = `Reseña anónima ${RUN}`;
    const page = await asRole(browser, 'cliente_a');
    const dialog = await openRateDialog(page, svc.title);
    await dialog.getByLabel('Comentario (opcional)').fill(comment);
    await dialog
      .getByRole('checkbox', { name: 'Calificar de forma anónima' })
      .click();
    await dialog.getByRole('button', { name: 'Enviar calificación' }).click();
    await expect(page.getByText('Calificación enviada')).toBeVisible();
    const list = (await json<RatingApi[]>(
      await cliente.get(be(`ratings/service/${svc.referenceId}`)),
    ))!;
    expect(list[0].isAnonymous).toBe(true);

    await test.step('el profesional la ve como Anonimo y ninguna respuesta trae la identidad', async () => {
      const proPage = await asRole(browser, 'pro_aprobado');
      const bodies: { url: string; text: string }[] = [];
      proPage.on('response', (res) => {
        if (res.url().includes('/api/backend/'))
          void res
            .text()
            .then((t) => bodies.push({ url: res.url(), text: t }))
            .catch(() => {});
      });
      await proPage.goto('/pro/calificaciones');
      await settle(proPage);
      const row = await findRowAcrossPages(proPage, comment);
      await expect(row).toContainText('Anónimo');
      await expect(row).not.toContainText('Cliente A');
      await captureScreen(proPage, 'pro-calificaciones-anonima');
      await scanA11y(proPage, 'pro-calificaciones-anonima');
      // Solo la calificacion anonima (por su comentario unico): la lista de resenas del profesional incluye
      // tambien las NO anonimas de otras pruebas, cuyo autor si es visible (ver CP-WEB-RAT-307).
      const rated = bodies.filter((b) =>
        /\/(ratings|professionals\/\d+\/reviews)/.test(b.url),
      );
      expect(rated.length).toBeGreaterThan(0);
      const mine = rated.filter((b) => b.text.includes(comment));
      expect(mine.length).toBeGreaterThan(0);
      for (const b of mine) {
        const items = ((): ReviewApi[] => {
          const d = (JSON.parse(b.text) as { data: unknown }).data;
          return Array.isArray(d)
            ? (d as ReviewApi[])
            : ((d as { data: ReviewApi[] }).data ?? []);
        })().filter((r) => r.review === comment);
        expect(items.length, b.url).toBe(1);
        expect(items[0].user ?? null, b.url).toBeNull();
        expect(JSON.stringify(items[0]), b.url).not.toMatch(
          /Cliente|cliente_a@|5959810/,
        );
      }
      await proPage.context().close();
    });

    await test.step('por API ni el profesional ni otro cliente ven autor (userReferenceId/createdBy/lastChangedBy/userName)', async () => {
      for (const who of [pro, clienteB]) {
        for (const path of [
          `ratings/service/${svc.referenceId}`,
          `ratings/${list[0].referenceId}`,
        ]) {
          const res = await who.get(be(path));
          expect(res.status(), path).toBe(200);
          const text = await res.text();
          expect(text).toContain('"isAnonymous":true');
          expect(text).not.toContain('Cliente A');
          expect(text).toMatch(/"userReferenceId":null/);
          // Los campos de auditoría van nulos o directamente no salen (respuestas con campos explícitos).
          expect(text).not.toMatch(/"createdBy":(?!null)/);
          expect(text).not.toMatch(/"lastChangedBy":(?!null)/);
        }
      }
    });
    await page.context().close();
  });

  test('CP-WEB-RAT-303 editar: solo el autor edita (403 al resto), PATCH con comment da 200 y la edicion se ve al profesional', async ({
    browser,
  }) => {
    const svc = await completedService('editar');
    const created = await cliente.post(be('ratings'), {
      data: rateBody(svc.referenceId),
    });
    expect(created.status()).toBe(201);
    const r = (await json<RatingApi>(created))!;

    expect(
      (
        await clienteB.patch(be(`ratings/${r.referenceId}`), {
          data: { comment: 'intruso' },
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await pro.patch(be(`ratings/${r.referenceId}`), {
          data: { rating: 1 },
        })
      ).status(),
    ).toBe(403);

    const edited = `editado ${RUN}`;
    const patch = await cliente.patch(be(`ratings/${r.referenceId}`), {
      data: { rating: 3, comment: edited },
    });
    // DEF-BE (W4): antes un PATCH con `comment` daba 500.
    expect(patch.status()).toBe(200);
    const after = (await json<RatingApi>(patch))!;
    expect(after.rating).toBe(3);
    expect(after.review).toBe(edited);

    const proPage = await asRole(browser, 'pro_aprobado');
    await proPage.goto('/pro/calificaciones');
    await settle(proPage);
    await expect(await findRowAcrossPages(proPage, edited)).toContainText(
      '3.0',
    );
    await proPage.context().close();
  });

  test('CP-WEB-RAT-304 IDOR y reglas: ajeno no edita/borra; quien no participo no califica; una borrada por su autor deja de verse; /admin/ratings exige permiso', async ({
    browser,
  }) => {
    const svc = await completedService('idor');
    // No participante: 403; sin servicio COMPLETED propio no hay forma de calificar.
    const intruder = await clienteB.post(be('ratings'), {
      data: rateBody(svc.referenceId),
    });
    expect(intruder.status()).toBe(403);

    const created = await cliente.post(be('ratings'), {
      data: rateBody(svc.referenceId, { isAnonymous: true }),
    });
    expect(created.status()).toBe(201);
    const r = (await json<RatingApi>(created))!;
    expect(
      (await clienteB.delete(be(`ratings/${r.referenceId}`))).status(),
    ).toBe(403);
    expect((await pro.delete(be(`ratings/${r.referenceId}`))).status()).toBe(
      403,
    );
    expect((await clienteB.get(be('admin/ratings'))).status()).toBe(403);

    await test.step('el autor la borra: desaparece para todos', async () => {
      // OBS-BE-W4-02 (decision de negocio pendiente): el backend solo deja borrar al AUTOR dentro de la
      // ventana de edicion; el admin recibe 403 aunque `/admin/ratings` ofrezca "Eliminar".
      expect(
        (await admin.delete(be(`ratings/${r.referenceId}`))).status(),
      ).toBe(403);
      expect(
        (await cliente.delete(be(`ratings/${r.referenceId}`))).status(),
      ).toBe(204);
      for (const who of [cliente, pro, clienteB]) {
        expect((await who.get(be(`ratings/${r.referenceId}`))).status()).toBe(
          404,
        );
        const list = (await json<RatingApi[]>(
          await who.get(be(`ratings/service/${svc.referenceId}`)),
        ))!;
        expect(list.map((x) => x.referenceId)).not.toContain(r.referenceId);
      }
    });

    await test.step('UI: otro cliente no entra a /admin/ratings; el admin ve el listado', async () => {
      const other = await asRole(browser, 'cliente_b');
      await other.goto('/admin/ratings');
      await settle(other);
      await expect(other.getByTestId('access-denied')).toBeVisible();
      await captureScreen(other, 'admin-ratings-sin-acceso');
      await scanA11y(other, 'admin-ratings-sin-acceso');
      await other.context().close();

      const staff = await asRole(browser, 'admin');
      await staff.goto('/admin/ratings');
      await settle(staff);
      await expect(staff.getByRole('table')).toBeVisible();
      await captureScreen(staff, 'admin-ratings');
      await scanA11y(staff, 'admin-ratings');
      await staff.context().close();
    });
  });

  test('CP-WEB-RAT-305 matriz de errores del dialogo de calificar: 401, 403, 404, 409, 422 y 500 se informan sin romper la pantalla', async ({
    browser,
  }) => {
    const svc = await completedService('matriz');
    const page = await asRole(browser, 'cliente_a');
    const cases: { status: number; message: string; expected: string }[] = [
      {
        status: 403,
        message: 'No participaste en este servicio',
        expected: 'No participaste en este servicio',
      },
      {
        status: 404,
        message: 'Servicio no encontrado',
        expected: 'Servicio no encontrado',
      },
      {
        status: 409,
        message: 'Ya has calificado este servicio',
        expected: 'Ya has calificado este servicio',
      },
      {
        status: 422,
        message: 'Calificación inválida',
        expected: 'Calificación inválida',
      },
      { status: 500, message: 'Error interno', expected: 'Error interno' },
    ];
    for (const c of cases) {
      await page.route('**/api/backend/ratings', (route) =>
        route.request().method() === 'POST'
          ? route.fulfill({
              status: c.status,
              contentType: 'application/json',
              body: JSON.stringify({
                success: false,
                error: { code: c.status, message: c.message, error: 'x' },
              }),
            })
          : route.continue(),
      );
      const dialog = await openRateDialog(page, svc.title);
      await dialog.getByRole('button', { name: 'Enviar calificación' }).click();
      await expect(page.getByText(c.expected).first()).toBeVisible();
      await captureScreen(page, `mis-servicios-calificar-error-${c.status}`);
      await page.unroute('**/api/backend/ratings');
    }
    await scanA11y(page, 'mis-servicios-calificar-error');

    await test.step('401: sin sesion la pantalla redirige al login', async () => {
      await page.context().clearCookies();
      await page.goto('/mis-servicios');
      await expect(page).toHaveURL(/\/login/);
      await captureScreen(page, 'mis-servicios-sin-sesion');
    });
    await page.context().close();
  });

  test('CP-WEB-RAT-306 el profesional califica al cliente: anonima no expone autoria y la duplicada da 409', async () => {
    const svc = await completedService('pro-a-cliente');
    const clientRef = (await json<{ id: string }>(
      await cliente.get(be('auth/me')),
    ))!.id;
    const body = {
      clientId: clientRef,
      serviceRequestId: svc.referenceId,
      rating: 5,
      comment: `cliente excelente ${RUN}`,
      isAnonymous: true,
    };
    const created = await pro.post(be('ratings/professional-to-client'), {
      data: body,
    });
    expect(created.status()).toBe(201);
    expect(
      (
        await pro.post(be('ratings/professional-to-client'), { data: body })
      ).status(),
    ).toBe(409);
    // el cliente (receptor) y un tercero no ven quien califico.
    for (const who of [cliente, clienteB]) {
      const text = await (
        await who.get(be(`ratings/service/${svc.referenceId}`))
      ).text();
      expect(text).not.toContain('Pro Aprobado');
      expect(text).toMatch(/"createdBy":null/);
    }
  });

  // DEF-BE-081 (corregido en backend; antes DEF-BE-W4-01): `GET /professionals/:referenceId/reviews` devuelve en `user`
  // solo {firstName, lastName}. La Web solo usa nombre y apellido.
  test('CP-WEB-RAT-307 DEF-BE-081: las reseñas no anónimas no exponen el email ni el teléfono del autor', async () => {
    const svc = await completedService('pii');
    expect(
      (
        await cliente.post(be('ratings'), { data: rateBody(svc.referenceId) })
      ).status(),
    ).toBe(201);
    const proRef = (await json<{ referenceId: string }>(
      await pro.get(be('professionals/me')),
    ))!.referenceId;
    const text = await (
      await clienteB.get(
        be(`professionals/${proRef}/reviews?page=1&pageSize=50`),
      )
    ).text();
    expect(text).not.toMatch(/cliente_a@e2e/);
    expect(text).not.toContain('"phoneNumber"');
    expect(text).not.toContain('"email"');
  });
});
