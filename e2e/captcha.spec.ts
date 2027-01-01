/**
 * Suite: captcha en login, registro y pedidos de correo contra el fake-backend (CI).
 * Casos: CP-WEB-CAP-030..039 (ver test/qa/casos/CP-CAP.md)
 * Tipo: e2e   Prioridad: P0
 * Precondiciones: fake-backend (`e2e/fake-backend/captcha.mjs`) + build de Next. Widget simulado:
 * nunca se usa el guardian real.
 * Trazabilidad: AUTH-1 (captcha en las rutas públicas de cuenta)
 */
import AxeBuilder from '@axe-core/playwright';
import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { providerRenders, stubTurnstile } from './turnstile-stub';

const FAKE = 'http://127.0.0.1:4000';
const REQUIRED = 'Completá la verificación de seguridad e intentá de nuevo';
const UNAVAILABLE =
  'La verificación de seguridad no está disponible; probá en unos minutos';

async function captcha(
  request: APIRequestContext,
  state: {
    mode: string;
    unavailable?: boolean;
    silent?: boolean;
    host?: boolean;
  },
) {
  await request.post(`${FAKE}/__test__/captcha`, { data: state });
}

/** Espera a que el iframe simulado haya entregado su token. */
async function verified(page: Page) {
  await expect(
    page.frameLocator('iframe[title="captcha"]').getByRole('status'),
  ).toHaveText('Captcha simulado: verificado');
}

async function fillLogin(page: Page, email: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill('Sup3rSecreto!');
}

test.describe('Captcha', () => {
  test.afterEach(async ({ request }) => {
    await captcha(request, { mode: 'off' });
  });

  test('CP-WEB-CAP-030 apagado no hay widget y se ingresa igual', async ({
    page,
    request,
  }) => {
    await captcha(request, { mode: 'off' });
    await page.goto('/login');

    await expect(page.locator('iframe')).toHaveCount(0);
    await fillLogin(page, 'ana@tekoapp.com.py');
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page).toHaveURL('/admin');
  });

  test('CP-WEB-CAP-031 activo: cada intento de login usa un token nuevo', async ({
    page,
    request,
  }) => {
    await captcha(request, { mode: 'enforce' });
    const response = await page.goto('/login');
    expect(response?.headers()['content-security-policy']).toMatch(
      /frame-src [^;]*http:\/\/localhost:4000/,
    );

    await verified(page);
    await fillLogin(page, 'fail@tekoapp.com.py');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.getByText('Credenciales inválidas')).toBeVisible();

    // Un token reusado daría CAPTCHA_REQUIRED en lugar del login correcto.
    await verified(page);
    await page.getByLabel('Email').fill('ana@tekoapp.com.py');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page).toHaveURL('/admin');
  });

  test('CP-WEB-CAP-032 sin token muestra el pedido de verificación', async ({
    page,
    request,
  }) => {
    await captcha(request, { mode: 'enforce', silent: true });
    await page.goto('/login');

    await fillLogin(page, 'ana@tekoapp.com.py');
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page.getByText(REQUIRED)).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('CP-WEB-CAP-033 con la verificación caída lo explica', async ({
    page,
    request,
  }) => {
    await captcha(request, { mode: 'enforce', unavailable: true });
    await page.goto('/login');

    await verified(page);
    await fillLogin(page, 'ana@tekoapp.com.py');
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page.getByText(UNAVAILABLE)).toBeVisible();
  });

  test('CP-WEB-CAP-034 el registro pasa el captcha hasta el backend', async ({
    page,
    request,
  }) => {
    await captcha(request, { mode: 'enforce' });
    await page.goto('/register');

    await verified(page);
    await page.getByLabel('Nombre').fill('Ana');
    await page.getByLabel('Apellido').fill('García');
    await page.getByLabel('Email').fill('ana@tekoapp.com.py');
    await page.getByLabel('Teléfono').fill('+595981123456');
    await page.getByLabel('Contraseña', { exact: true }).fill('Sup3rSecreto!');
    await page.getByLabel('Confirmar contraseña').fill('Sup3rSecreto!');
    await page
      .getByRole('checkbox', { name: 'Acepto los términos y condiciones' })
      .click();
    await page.getByRole('button', { name: 'Crear cuenta' }).click();

    await expect(page.getByRole('status')).toContainText('Revisá tu correo');
  });

  test('CP-WEB-CAP-035 "olvidé mi contraseña" pasa el captcha por el proxy', async ({
    page,
    request,
  }) => {
    await captcha(request, { mode: 'enforce' });
    await page.goto('/auth/forgot-password');

    await verified(page);
    await page.getByLabel('Email').fill('nadie@tekoapp.com.py');
    await page.getByRole('button', { name: 'Enviar enlace' }).click();

    await expect(page.getByRole('status')).toContainText(
      'Si el correo está registrado',
    );
  });

  test('CP-WEB-CAP-036 el login con widget no tiene violaciones serias de accesibilidad', async ({
    page,
    request,
  }) => {
    await captcha(request, { mode: 'enforce' });
    await page.goto('/login');
    await verified(page);

    const { violations } = await new AxeBuilder({ page })
      .include('form')
      .analyze();

    expect(
      violations.filter((v) =>
        ['serious', 'critical'].includes(v.impact ?? ''),
      ),
    ).toEqual([]);
  });

  test('CP-WEB-CAP-037 en modo host la CSP deja cargar el proveedor en la página', async ({
    page,
    request,
  }) => {
    // El script oficial se reemplaza por un doble; la CSP igual se aplica sobre su URL.
    await stubTurnstile(page);
    const violations: string[] = [];
    page.on('console', (message) => {
      if (message.text().includes('Content Security Policy')) {
        violations.push(message.text());
      }
    });
    await captcha(request, { mode: 'enforce', host: true });
    const response = await page.goto('/login');
    expect(response?.headers()['content-security-policy']).toMatch(
      /script-src [^;]*https:\/\/challenges\.cloudflare\.com/,
    );

    // Con el proveedor en la página, el widget oculta su iframe.
    const status = page
      .frameLocator('iframe[title="captcha"]')
      .getByRole('status', { includeHidden: true });
    await expect(page.getByText('Proveedor simulado')).toBeVisible();
    await expect(page.locator('iframe[title="captcha"]')).toBeHidden();
    await expect(status).toHaveAttribute('data-issued', '1');
    await fillLogin(page, 'fail@tekoapp.com.py');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.getByText('Credenciales inválidas')).toBeVisible();

    // El reinicio vuelve a pedir el proveedor y entrega un token nuevo.
    await expect(status).toHaveAttribute('data-issued', '2');
    await page.getByLabel('Email').fill('ana@tekoapp.com.py');
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page).toHaveURL('/admin');
    expect(violations).toEqual([]);
  });

  test('CP-WEB-CAP-038 modo host: el proveedor sigue el tema de la app y ocupa el ancho', async ({
    page,
    context,
    request,
  }) => {
    await stubTurnstile(page);
    await captcha(request, { mode: 'enforce', host: true });
    // El sistema operativo en claro: manda el tema elegido en la app (oscuro por defecto).
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/login');

    const status = page
      .frameLocator('iframe[title="captcha"]')
      .getByRole('status', { includeHidden: true });
    await expect(status).toHaveAttribute('data-issued', '1');
    expect(await providerRenders(page)).toEqual([
      { theme: 'dark', size: 'flexible', language: 'es' },
    ]);

    // El selector de tema no está en las pantallas de ingreso: se cambia desde otra pestaña.
    const other = await context.newPage();
    await other.goto('/login');
    await other.evaluate(() => localStorage.setItem('theme', 'light'));
    await other.close();

    await expect(page.locator('html')).toHaveClass(/light/);
    // El token anterior se descarta y el proveedor se dibuja de nuevo con el tema nuevo.
    await expect
      .poll(async () => (await providerRenders(page)).at(-1)?.theme)
      .toBe('light');
    await expect(status).toHaveAttribute('data-issued', '2');
    await expect(page.locator('.gdn-provider')).toHaveCount(1);
    const widths = await page
      .locator('.gdn-provider')
      .evaluate((slot) => [
        slot.getBoundingClientRect().width,
        slot.closest('form')!.getBoundingClientRect().width,
      ]);
    expect(widths[0]).toBe(widths[1]);

    await fillLogin(page, 'ana@tekoapp.com.py');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page).toHaveURL('/admin');
  });

  test('CP-WEB-CAP-039 modo host: el proveedor sigue el idioma de la app', async ({
    page,
    request,
  }) => {
    await stubTurnstile(page);
    await captcha(request, { mode: 'enforce', host: true });
    await page.goto('/login');
    await expect
      .poll(async () => (await providerRenders(page)).at(-1)?.language)
      .toBe('es');

    await page.getByRole('button', { name: 'Cambiar idioma' }).click();
    await page.getByRole('menuitem', { name: 'English' }).click();

    await expect
      .poll(async () => (await providerRenders(page)).at(-1)?.language)
      .toBe('en');
  });
});
