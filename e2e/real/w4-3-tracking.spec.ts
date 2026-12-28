/**
 * Suite: W4-3 Mapa/seguimiento (M8): WebSocket `/locations`, acceso a locations y seguimiento en la UI
 * (cliente y staff) contra el backend REAL con los contratos W4.
 * Casos: CP-WEB-TRK-311..316 (ver test/qa/casos/CP-TRK.md)
 * Tipo: e2e multi-rol (+ a11y + captura)   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado; cliente_a, cliente_b, pro_aprobado y admin. El
 *   profesional se pone en linea y emite ubicacion por su propio socket; el servicio se prepara por API.
 * Trazabilidad: plan maestro M8; WS sin credencial, invalida o ticket reusado -> rechazo;
 *   `locationUpdated` = aproximada global; `exactLocationUpdated` solo en la sala `professional:<id>` por
 *   `subscribeToProfessional` autorizado; al completarse el servicio el cliente deja de recibir la exacta;
 *   el modulo REST `tracking` ya no existe. OBS-WEB-W4-01: el mapa de Google necesita API key (no hay en e2e),
 *   por eso el seguimiento muestra coordenadas + enlace al mapa.
 */
import {
  expect,
  request as pwRequest,
  test,
  type APIRequestContext,
} from '@playwright/test';
import {
  captureScreen,
  loginWith,
  newBffContext,
  newBffContextWith,
  registerViaApi,
  scanA11y,
  setTheme,
  settle,
  USERS,
} from './support';
import { asRole, be, createServiceApi, json, RUN } from './support/w3';
import {
  acceptContentLiability,
  emitLocation as emit,
  openProbe,
  quiet,
  ticketAuth,
} from './support/w4';

let cliente: APIRequestContext;
let clienteB: APIRequestContext;
let pro: APIRequestContext;
let admin: APIRequestContext;
let baseURL: string;

test.beforeAll(async ({}, testInfo) => {
  baseURL = String(testInfo.project.use.baseURL);
  cliente = await newBffContext(baseURL, 'cliente_a');
  clienteB = await newBffContext(baseURL, 'cliente_b');
  pro = await newBffContext(baseURL, 'pro_aprobado');
  admin = await newBffContext(baseURL, 'admin');
  // En linea: sin esto no hay difusion aproximada global.
  expect(
    (
      await pro.patch(be('locations/online'), { data: { isOnline: true } })
    ).status(),
  ).toBeLessThan(300);
});

test.afterAll(async () => {
  await pro.patch(be('locations/online'), { data: { isOnline: false } });
});

/** Servicio de cliente_a aceptado por pro_aprobado (queda ACCEPTED). Devuelve ref, id numerico (REST) y UUID del pro. */
async function acceptedService(
  label: string,
  owner: APIRequestContext = cliente,
) {
  const svc = await createServiceApi(owner, `E2E W4 ${RUN} ${label}`);
  const accept = await pro.post(be(`services/${svc.referenceId}/accept`));
  expect(accept.status(), 'accept').toBe(201);
  const detail = (await json<{
    professionalId: number;
    professional: { referenceId: string };
  }>(await owner.get(be(`services/${svc.referenceId}`))))!;
  return {
    ref: svc.referenceId,
    title: svc.title,
    professionalId: detail.professionalId,
    professionalRef: detail.professional.referenceId,
  };
}

/**
 * Cliente descartable: cliente_a acumula servicios ACTIVOS con pro_aprobado entre corridas y el backend
 * autoriza la sala exacta mientras exista alguno, asi que el corte al completarse solo se prueba con un
 * cliente cuyo UNICO servicio activo es el de la prueba.
 */
async function freshClient() {
  const creds = await registerViaApi(baseURL, {
    firstName: 'Seguimiento',
    lastName: RUN.slice(0, 6),
  });
  const ctx = await newBffContextWith(baseURL, creds);
  // Crear servicios exige el aviso de contenido de usuario (403 CONSENT_REQUIRED si falta).
  await acceptContentLiability(ctx);
  return { creds, ctx };
}

test.describe('W4-3 Seguimiento', () => {
  test('CP-WEB-TRK-311 el WebSocket rechaza sin credencial, con credencial invalida y con un ticket ya usado', async () => {
    // refresh token real de la sesion (cookie del BFF): no sirve como credencial del socket.
    const login = await pwRequest.newContext({ baseURL });
    const res = await login.post('/api/auth/login', {
      data: {
        email: USERS.cliente_a.email,
        password: USERS.cliente_a.password,
      },
    });
    const refresh = res
      .headersArray()
      .filter((h) => h.name.toLowerCase() === 'set-cookie')
      .map((h) => h.value.split(';')[0])
      .find((c) => c.startsWith('refreshToken='))
      ?.slice('refreshToken='.length);
    await login.dispose();
    expect(refresh, 'el BFF emite cookie refreshToken').toBeTruthy();

    const used = await ticketAuth(cliente);
    const first = openProbe(used);
    await first.waitFor('connect');
    first.close();

    for (const [label, auth] of [
      ['sin credencial', {}],
      ['token vacio', { token: '' }],
      ['token basura', { token: 'abc.def.ghi' }],
      ['refresh token', { token: refresh }],
      ['ticket basura', { ticket: 'no-existe' }],
      ['ticket ya usado', used],
    ] as const) {
      const probe = openProbe(auth);
      // Token invalido/ausente: el handshake falla con `connect_error: unauthorized` (el socket nunca
      // llega a conectar), ya no es un `disconnect` posterior.
      expect(await probe.waitFor('connect_error'), label).toBe('unauthorized');
      expect(probe.has('connect'), label).toBe(false);
      expect(
        probe.events.some(
          (e) =>
            e.name === 'exactLocationUpdated' || e.name === 'locationUpdated',
        ),
        label,
      ).toBe(false);
      probe.close();
    }

    // Un ticket recien emitido conecta y se mantiene.
    const ok = openProbe(await ticketAuth(cliente));
    await ok.waitFor('connect');
    await quiet(800);
    expect(ok.has('disconnect')).toBe(false);
    ok.close();
  });

  test('CP-WEB-TRK-312 locations por REST: anonimo 401; otro usuario 403; cliente con servicio activo y admin 200; el modulo tracking no existe', async () => {
    const svc = await acceptedService('rest');
    const anon = await pwRequest.newContext({ baseURL });
    for (const path of [
      `locations/professional/${svc.professionalId}`,
      'locations/nearby?latitude=-25.26&longitude=-57.57',
      'locations/online-count',
    ]) {
      expect((await anon.get(be(path))).status(), `anonimo ${path}`).toBe(401);
    }
    await anon.dispose();

    // El profesional publica su posicion: sin coordenadas el endpoint responde 404 (no depende del
    // estado que dejen otras corridas sobre el mismo seed).
    expect(
      (
        await pro.post(be('locations/update'), {
          data: { latitude: -25.28, longitude: -57.63 },
        })
      ).status(),
      'el profesional publica su posicion',
    ).toBe(200);
    const exact = be(`locations/professional/${svc.professionalId}`);
    expect((await clienteB.get(exact)).status(), 'otro cliente').toBe(403);
    expect(
      (await cliente.get(exact)).status(),
      'cliente con servicio activo',
    ).toBe(200);
    expect((await admin.get(exact)).status(), 'admin').toBe(200);
    expect((await pro.get(exact)).status(), 'el propio profesional').toBe(200);
    // El modulo REST `tracking` fue eliminado en W4.
    for (const path of ['tracking', `tracking/${svc.ref}`]) {
      expect((await cliente.get(be(path))).status(), path).toBe(404);
    }
  });

  test('CP-WEB-TRK-313 canales WS: la aproximada es global, la exacta solo en la sala autorizada y se corta al completarse el servicio', async () => {
    const owner = await freshClient();
    const svc = await acceptedService('ws', owner.ctx);
    // La aproximada se difunde como mucho cada 15 s por profesional y la autorizacion de la sala exacta
    // se reevalua cada 30 s: el caso espera esas ventanas.
    test.slow();
    const proSock = openProbe(await ticketAuth(pro));
    const clientSock = openProbe(await ticketAuth(owner.ctx));
    const strangerSock = openProbe(await ticketAuth(clienteB));
    await Promise.all([
      proSock.waitFor('connect'),
      clientSock.waitFor('connect'),
      strangerSock.waitFor('connect'),
    ]);
    for (const s of [clientSock, strangerSock]) {
      s.socket.emit('subscribeToProfessional', {
        professionalReferenceId: svc.professionalRef,
      });
    }
    // La confirmacion devuelve el UUID tal como se mando.
    expect(await clientSock.waitFor('subscriptionConfirmed')).toMatchObject({
      professionalReferenceId: svc.professionalRef,
    });
    expect(await strangerSock.waitFor('subscriptionError')).toMatchObject({
      professionalReferenceId: svc.professionalRef,
    });

    await quiet(15_100);
    await emit(proSock, -25.28, -57.63);
    // el cliente recibe la exacta (coordenada tal cual) y la aproximada (distinta, ofuscada)
    const exact = (await clientSock.waitFor('exactLocationUpdated')) as {
      professionalReferenceId: string;
      location: { latitude: number; longitude: number };
    };
    // Los eventos identifican al profesional solo por su UUID publico.
    expect(exact.professionalReferenceId).toBe(svc.professionalRef);
    expect(exact).not.toHaveProperty('professionalId');
    expect(exact.location).toMatchObject({
      latitude: -25.28,
      longitude: -57.63,
    });
    const approx = (await clientSock.waitFor('locationUpdated')) as {
      location: { latitude: number; longitude: number };
    };
    expect(approx.location.latitude).not.toBe(-25.28);
    // el ajeno solo recibe la aproximada: nunca la exacta.
    const seen = await strangerSock.waitFor('locationUpdated');
    expect(seen).toMatchObject({
      professionalReferenceId: svc.professionalRef,
    });
    expect(seen).not.toHaveProperty('professionalId');
    await quiet();
    expect(strangerSock.has('exactLocationUpdated')).toBe(false);

    await test.step('al completarse el servicio el cliente es expulsado y deja de recibir la exacta', async () => {
      for (const step of ['start', 'complete'])
        expect(
          (await pro.post(be(`services/${svc.ref}/${step}`))).status(),
        ).toBe(201);
      const before = clientSock.events.filter(
        (e) => e.name === 'exactLocationUpdated',
      ).length;
      await quiet(30_100);
      await emit(proSock, -25.29, -57.64);
      await clientSock.waitFor('subscriptionRevoked');
      await quiet();
      expect(
        clientSock.events.filter((e) => e.name === 'exactLocationUpdated')
          .length,
      ).toBe(before);
    });
    for (const s of [proSock, clientSock, strangerSock]) s.close();
  });

  test('CP-WEB-TRK-314 UI cliente: la tarjeta de seguimiento sigue al profesional en vivo y se cierra al completarse el servicio', async ({
    browser,
  }) => {
    test.slow();
    const owner = await freshClient();
    const svc = await acceptedService('ui-cliente', owner.ctx);
    const ctx = await browser.newContext({ locale: 'es-PY' });
    const page = await ctx.newPage();
    await setTheme(page, 'light');
    await loginWith(page, owner.creds);
    await page.goto(`/mis-servicios/${svc.ref}`);
    await settle(page);
    const card = page.getByTestId('tracking-card');
    await expect(card).toBeVisible();
    await expect(page.getByTestId('tracking-status')).toHaveText('En vivo');
    await expect(page.getByTestId('tracking-hint')).toBeVisible();
    await captureScreen(page, 'mis-servicios-detalle-seguimiento-espera');
    await scanA11y(page, 'mis-servicios-detalle-seguimiento-espera');

    const proSock = openProbe(await ticketAuth(pro));
    await proSock.waitFor('connect');
    await emit(proSock, -25.28, -57.63);
    await expect(page.getByTestId('tracking-position')).toContainText(
      'Latitud -25.28000, longitud -57.63000',
    );
    await captureScreen(page, 'mis-servicios-detalle-seguimiento-en-vivo');
    await scanA11y(page, 'mis-servicios-detalle-seguimiento-en-vivo');
    await emit(proSock, -25.3, -57.6);
    await expect(page.getByTestId('tracking-position')).toContainText(
      'Latitud -25.30000, longitud -57.60000',
    );

    for (const step of ['start', 'complete'])
      expect((await pro.post(be(`services/${svc.ref}/${step}`))).status()).toBe(
        201,
      );
    await quiet(30_100);
    await emit(proSock, -25.31, -57.61);
    await expect(page.getByTestId('tracking-status')).toHaveText('Finalizado');
    await captureScreen(page, 'mis-servicios-detalle-seguimiento-finalizado');
    // Recargar: el servicio ya esta COMPLETED y no se ofrece seguimiento.
    await page.reload();
    await settle(page);
    await expect(page.getByTestId('tracking-card')).toHaveCount(0);
    proSock.close();
    await page.context().close();
  });

  test('CP-WEB-TRK-315 UI: otro cliente no ve el seguimiento ajeno; sin ticket el estado es "No disponible"; staff sigue a un profesional', async ({
    browser,
  }) => {
    const svc = await acceptedService('ui-aislamiento');

    await test.step('otro cliente no accede al servicio ni al seguimiento', async () => {
      const other = await asRole(browser, 'cliente_b');
      await other.goto(`/mis-servicios/${svc.ref}`);
      await settle(other);
      await expect(other.getByTestId('tracking-card')).toHaveCount(0);
      await captureScreen(other, 'mis-servicios-detalle-seguimiento-ajeno');
      await other.context().close();
    });

    await test.step('401 en el ticket: el cliente ve "No disponible" sin romper la pantalla', async () => {
      const page = await asRole(browser, 'cliente_a');
      await page.route('**/api/realtime/ticket', (route) =>
        route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'No autenticado' }),
        }),
      );
      await page.goto(`/mis-servicios/${svc.ref}`);
      await settle(page);
      await expect(page.getByTestId('tracking-status')).toHaveText(
        'No disponible',
      );
      await captureScreen(
        page,
        'mis-servicios-detalle-seguimiento-no-disponible',
      );
      await scanA11y(page, 'mis-servicios-detalle-seguimiento-no-disponible');
      await page.context().close();
    });

    await test.step('staff: id invalido se valida; un profesional valido se sigue en vivo', async () => {
      const staff = await asRole(browser, 'admin');
      await staff.goto('/admin/locations');
      await settle(staff);
      await staff.getByLabel('Id público (UUID) del profesional').fill('abc');
      await expect(
        staff.getByText('Ingresá el UUID del profesional', { exact: false }),
      ).toBeVisible();
      await expect(
        staff.getByRole('button', { name: 'Seguir' }),
      ).toBeDisabled();
      await staff
        .getByLabel('Id público (UUID) del profesional')
        .fill(svc.professionalRef);
      await staff.getByRole('button', { name: 'Seguir' }).click();
      await expect(staff.getByTestId('tracking-status')).toHaveText('En vivo');
      const proSock = openProbe(await ticketAuth(pro));
      await proSock.waitFor('connect');
      await emit(proSock, -25.4, -57.5);
      await expect(staff.getByTestId('tracking-position')).toContainText(
        'Latitud -25.40000, longitud -57.50000',
      );
      await captureScreen(staff, 'admin-locations-seguimiento');
      await scanA11y(staff, 'admin-locations-seguimiento');
      proSock.close();
      await staff.context().close();
    });

    await test.step('un cliente no entra a /admin/locations', async () => {
      const other = await asRole(browser, 'cliente_b');
      await other.goto('/admin/locations');
      await settle(other);
      await expect(other.getByTestId('access-denied')).toBeVisible();
      await other.context().close();
    });
  });

  test('CP-WEB-TRK-316 cliente sin servicio con ese profesional: la suscripcion exacta se deniega', async () => {
    const stranger = openProbe(await ticketAuth(clienteB));
    await stranger.waitFor('connect');
    // El id numerico ya no se acepta: solo el UUID publico.
    for (const id of ['2', 'abc', '-1', '1.5', '99999999']) {
      stranger.socket.emit('subscribeToProfessional', {
        professionalReferenceId: id,
      });
    }
    await stranger.waitFor('subscriptionError');
    await quiet();
    expect(stranger.has('subscriptionConfirmed')).toBe(false);
    stranger.close();
  });
});
