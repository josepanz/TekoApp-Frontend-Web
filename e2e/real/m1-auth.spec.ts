/**
 * Suite: M1 Auth y sesion - Web contra el backend REAL de e2e (BFF + cookies httpOnly).
 * Casos: CP-WEB-AUTH-101..111 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: e2e (+ a11y)   Prioridad: P0
 * Precondiciones: stack e2e del Backend arriba y sembrado (`pnpm e2e:up && pnpm e2e:seed &&
 *   pnpm e2e:serve`), fixtures admin/cliente_a/pro_aprobado/compliance. Next standalone lo
 *   levanta `scripts/e2e-real/serve.mjs` (webServer de `playwright.real.config.ts`).
 * Trazabilidad: plan maestro M1, contrato W1 (login 401 generico, logout 204), bug login:false.
 */
import { expect, test } from '@playwright/test';
import {
  BACKEND_API_URL,
  mailedToken,
  registerViaApi,
  backendClientAuth,
  loginUi,
  scanA11y,
  setTheme,
  settle,
  USERS,
  visit,
  captureScreen,
} from './support';

test.describe('M1 Auth', () => {
  test('CP-WEB-AUTH-101 login OK de admin aterriza en /admin y la home del modo cliente sigue accesible', async ({
    page,
  }) => {
    await visit(page, '/login', 'login');
    await loginUi(page, 'admin');
    await expect(page.getByTestId('access-denied')).toHaveCount(0);
    await settle(page);
    await scanA11y(page, 'admin-dashboard');
    await page.goto('/');
    await captureScreen(page, 'home');
    await settle(page);
    await scanA11y(page, 'home-admin');
    await page
      .getByRole('link', { name: 'Ir al panel de administración' })
      .click();
    await expect(page).toHaveURL('/admin');
  });

  test('CP-WEB-AUTH-102 login OK de cliente llega a la home del modo cliente', async ({
    page,
  }) => {
    await loginUi(page, 'cliente_a');
    await expect(
      page.getByRole('link', { name: 'Solicitar' }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Ir al panel de administración' }),
    ).toHaveCount(0);
  });

  test('CP-WEB-AUTH-103 login OK de profesional aterriza en /pro', async ({
    page,
  }) => {
    await loginUi(page, 'pro_aprobado');
    // Aterriza en /pro (que redirige a la bandeja); se navega explicito para no depender del salto.
    await page.goto('/pro/solicitudes');
    await captureScreen(page, 'pro-solicitudes');
    await expect(page).toHaveURL('/pro/solicitudes');
    await settle(page);
    await scanA11y(page, 'pro-home');
  });

  test('CP-WEB-AUTH-126 el from (returnTo) tiene prioridad sobre el aterrizaje por rol', async ({
    page,
  }) => {
    await page.goto('/admin/users');
    await captureScreen(page, 'admin-users');
    await expect(page).toHaveURL(/\/login\?from=%2Fadmin%2Fusers/);
    await page.getByLabel('Email').fill(USERS.admin.email);
    await page
      .getByLabel('Contraseña', { exact: true })
      .fill(USERS.admin.password);
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page).toHaveURL('/admin/users');
  });

  test('CP-WEB-AUTH-127 compliance aterriza en su primera seccion permitida (Legal)', async ({
    page,
  }) => {
    await loginUi(page, 'compliance');
    await expect(page).toHaveURL('/admin/legal/document-versions');
    await expect(page.getByTestId('access-denied')).toHaveCount(0);
  });

  test('CP-WEB-AUTH-104 email inexistente muestra error generico y sigue en /login (regresion bug login:false)', async ({
    page,
  }) => {
    await page.goto('/login');
    await captureScreen(page, 'login');
    await page.getByLabel('Email').fill('no-existe@e2e.tekoapp.local');
    await page.getByLabel('Contraseña', { exact: true }).fill('E2e-Passw0rd!');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.getByText('Credenciales inválidas.')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('CP-WEB-AUTH-105 password incorrecta muestra el mismo error y sigue en /login', async ({
    page,
  }) => {
    await page.goto('/login');
    await captureScreen(page, 'login');
    await page.getByLabel('Email').fill('cliente_a@e2e.tekoapp.local');
    await page.getByLabel('Contraseña', { exact: true }).fill('Incorrecta-1!');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.getByText('Credenciales inválidas.')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === 'accessToken')).toBeUndefined();
  });

  test('CP-WEB-AUTH-106 registro de un usuario nuevo con email unico', async ({
    page,
  }) => {
    const unique = `web.e2e.${Date.now()}.${Math.floor(Math.random() * 1e6)}`;
    await visit(page, '/register', 'register');
    await page.getByLabel('Nombre').fill('Web');
    await page.getByLabel('Apellido').fill('E2E');
    await page.getByLabel('Email').fill(`${unique}@e2e.tekoapp.local`);
    await page.getByLabel('Teléfono').fill('+595981123456');
    await page.getByLabel('Contraseña', { exact: true }).fill('E2e-Passw0rd!');
    await page.getByLabel('Confirmar contraseña').fill('E2e-Passw0rd!');
    await page
      .getByRole('checkbox', { name: 'Acepto los términos y condiciones' })
      .click();
    await page.getByRole('button', { name: 'Crear cuenta' }).click();
    await expect(page.getByRole('status')).toContainText('Revisá tu correo');
  });

  test('CP-WEB-AUTH-107 logout limpia las cookies, revoca el refresh en el backend y /admin vuelve a /login', async ({
    page,
    context,
  }) => {
    await loginUi(page, 'admin');
    const before = await context.cookies();
    const refresh = before.find((c) => c.name === 'refreshToken');
    expect(refresh, 'el login debe dejar la cookie refreshToken').toBeDefined();
    expect(before.find((c) => c.name === 'accessToken')).toBeDefined();

    await page.getByRole('button', { name: 'Menú de usuario' }).click();
    await page.getByRole('menuitem', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login/);

    const after = await context.cookies();
    expect(after.find((c) => c.name === 'accessToken')).toBeUndefined();
    expect(after.find((c) => c.name === 'refreshToken')).toBeUndefined();

    await page.goto('/admin');
    await captureScreen(page, 'admin');
    await expect(page).toHaveURL(/\/login\?from=%2Fadmin/);

    // El refresh token viejo ya no sirve en el backend (revocado por POST /auth/logout).
    const res = await fetch(`${BACKEND_API_URL}/v1/auth/refresh-token`, {
      method: 'POST',
      headers: {
        Authorization: await backendClientAuth(),
        Cookie: `refreshToken=${refresh!.value}`,
      },
    });
    expect(res.status).toBe(401);
  });

  test('CP-WEB-AUTH-108 cliente_a en /admin ve la pantalla de sin acceso (no crash)', async ({
    page,
  }) => {
    await loginUi(page, 'cliente_a');
    await page.goto('/admin');
    await captureScreen(page, 'admin');
    await expect(page.getByTestId('access-denied')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'No tenés acceso a esta sección' }),
    ).toBeVisible();
    await scanA11y(page, 'sin-acceso');
  });

  // DEF-WEB-001 (corregido): el layout admin deja entrar a cualquier staff y cada seccion exige su
  // permiso; compliance (solo legal.*) entra a las paginas legales.
  test('CP-WEB-AUTH-109 compliance ve las paginas legales', async ({
    page,
  }) => {
    await loginUi(page, 'compliance');
    for (const path of [
      '/admin/legal/consent-audit',
      '/admin/legal/document-versions',
      '/admin/legal/retention-policies',
    ]) {
      await visit(page, path, `compliance${path}`);
      await expect(page.getByTestId('access-denied')).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
  });

  test('CP-WEB-AUTH-129 compliance ve solo Legal en el sidebar y /admin lo redirige a su primera seccion', async ({
    page,
  }) => {
    await loginUi(page, 'compliance');
    await page.goto('/admin');
    await captureScreen(page, 'admin');
    await expect(page).toHaveURL('/admin/legal/document-versions');
    const sidebar = page.locator('[data-sidebar="sidebar"]').first();
    await expect(
      sidebar.getByRole('link', { name: 'Documentos legales' }),
    ).toBeVisible();
    await expect(
      sidebar.getByRole('link', { name: 'Auditoría de consentimiento' }),
    ).toBeVisible();
    for (const name of ['Usuarios', 'Resumen', 'Pagos', 'Categorías']) {
      await expect(
        sidebar.getByRole('link', { name, exact: true }),
      ).toHaveCount(0);
    }
  });

  // CP-WEB-A11Y-010: la pagina legal que ahora si carga para compliance, en claro y oscuro.
  test('CP-WEB-A11Y-010 /admin/legal/consent-audit sin violaciones axe serious/critical en claro y oscuro', async ({
    page,
  }) => {
    await loginUi(page, 'compliance');
    for (const scheme of ['light', 'dark'] as const) {
      await setTheme(page, scheme);
      await page.goto('/admin/legal/consent-audit');
      await captureScreen(page, 'admin-legal-consent-audit');
      await settle(page);
      await expect(page.locator('html')).toHaveClass(new RegExp(scheme));
      expect(
        await scanA11y(page, `compliance-consent-audit-${scheme}`),
        `violaciones serious/critical (${scheme})`,
      ).toBe(0);
    }
  });

  test('CP-WEB-AUTH-110 compliance no accede a las paginas de admin ajenas', async ({
    page,
  }) => {
    await loginUi(page, 'compliance');
    await page.goto('/admin/users');
    await captureScreen(page, 'admin-users');
    await settle(page);
    await expect(page.getByTestId('access-denied')).toBeVisible();
  });

  test('CP-WEB-AUTH-111 la sesion sobrevive a un reload y el JWT no es visible desde JS', async ({
    page,
  }) => {
    await loginUi(page, 'cliente_a');
    await page.reload();
    await expect(page).toHaveURL('/');
    await expect(
      page.getByRole('link', { name: 'Solicitar' }).first(),
    ).toBeVisible();
    const jsCookies = await page.evaluate(() => document.cookie);
    expect(jsCookies).not.toContain('accessToken');
    expect(jsCookies).not.toContain('refreshToken');
  });

  test('CP-WEB-ENUM-013 una cuenta sin confirmar ve el error genérico y puede entrar tras confirmar', async ({
    page,
    baseURL,
  }) => {
    const user = await registerViaApi(
      baseURL!,
      { firstName: 'Sin', lastName: 'Confirmar' },
      { verify: false },
    );
    const welcome = await mailedToken(user.email, '/auth/verify-email/confirm');
    await page.goto('/login');
    await page.getByLabel('Email').fill(user.email);
    await page.getByLabel('Contraseña', { exact: true }).fill(user.password);
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.locator('[data-slot="alert"]')).toContainText(
      'confirmá tu correo',
    );
    await expect(page).toHaveURL(/\/login/);

    // El login rechazado reenvía el enlace.
    const token = await mailedToken(
      user.email,
      '/auth/verify-email/confirm',
      welcome,
    );
    const verified = await page.request.post('/api/backend/auth/email/verify', {
      data: { token },
    });
    expect(verified.ok()).toBe(true);
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page).not.toHaveURL(/\/login/);
  });

  // DEF-BE-070 corregido en backend (429 ACCOUNT_TEMPORARILY_LOCKED desde el 4.º fallo) y DEF-WEB-023
  // (la pantalla de login mostraba solo el mensaje crudo del backend, sin decir cuánto esperar).
  // Usuario DESCARTABLE creado en el test: nunca se bloquean los usuarios del seed.
  test('CP-WEB-AUTH-130 cuatro logins fallidos muestran el bloqueo temporal con el tiempo de espera', async ({
    page,
    baseURL,
  }) => {
    const user = await registerViaApi(baseURL!, {
      firstName: 'Bloqueo',
      lastName: 'Descartable',
    });
    await page.goto('/login');
    await page.getByLabel('Email').fill(user.email);
    for (let i = 1; i <= 3; i++) {
      await page
        .getByLabel('Contraseña', { exact: true })
        .fill(`Incorrecta-${i}!`);
      await page.getByRole('button', { name: 'Ingresar' }).click();
      await expect(page.getByText('Credenciales inválidas.')).toBeVisible();
    }
    await page.getByLabel('Contraseña', { exact: true }).fill('Incorrecta-4!');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    const alert = page.locator('[data-slot="alert"]');
    await expect(alert).toContainText(/bloqueada temporalmente/i);
    await expect(alert).toContainText(/\b[45] minutos|\b\d+ segundos/);
    await expect(page).toHaveURL(/\/login/);
    await captureScreen(page, 'login-bloqueo-temporal');
    expect(
      await scanA11y(page, 'login-bloqueo-temporal'),
      'violaciones serious/critical',
    ).toBe(0);
    // Con la contraseña correcta tampoco entra mientras dura el bloqueo.
    await page.getByLabel('Contraseña', { exact: true }).fill(user.password);
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(alert).toContainText(/bloqueada temporalmente/i);
    await expect(page).toHaveURL(/\/login/);
  });
});
