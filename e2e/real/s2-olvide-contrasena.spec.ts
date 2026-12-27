/**
 * Suite: "olvidé mi contraseña" y cuenta sin contraseña desde el login.
 * Casos: CP-WEB-AUTH-151, CP-WEB-AUTH-152 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: e2e + a11y   Prioridad: P0
 * Precondiciones: stack e2e del Backend arriba (incluye MailHog en el puerto 58025).
 */
import { expect, test, type Page } from '@playwright/test';
import { registerViaApi, scanA11y, settle } from './support';
import { psql } from './support/w3';

const MAILHOG = process.env.E2E_MAILHOG_URL ?? 'http://localhost:58025';

/** Espera un correo al destinatario cuyo cuerpo contenga la ruta pedida. */
async function expectMailWith(email: string, path: string): Promise<void> {
  await expect
    .poll(
      async () => {
        const response = await fetch(
          `${MAILHOG}/api/v2/search?kind=to&query=${encodeURIComponent(email)}`,
        );
        const { items } = (await response.json()) as {
          items: { Content: { Body: string } }[];
        };
        return items.some((item) =>
          item.Content.Body.replace(/=\r?\n/g, '').includes(path),
        );
      },
      { timeout: 15_000, message: `correo con ${path}` },
    )
    .toBe(true);
}

async function requestReset(page: Page, email: string): Promise<void> {
  await page.goto('/login');
  await page.getByRole('link', { name: '¿Olvidaste tu contraseña?' }).click();
  await expect(page).toHaveURL(/\/auth\/forgot-password$/);
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Enviar enlace' }).click();
  await expect(page.getByRole('status')).toContainText(
    'Si el correo está registrado',
  );
}

test('CP-WEB-AUTH-151 pide el link desde el login, con la misma confirmación para un correo desconocido', async ({
  page,
  baseURL,
}) => {
  const user = await registerViaApi(String(baseURL), {
    firstName: 'Olvida',
    lastName: 'Clave',
  });

  await requestReset(page, user.email);
  await settle(page);
  await scanA11y(page, 'forgot-password');
  await expectMailWith(user.email, '/auth/reset-password');

  await requestReset(page, `nadie.${Date.now()}@e2e.tekoapp.local`);
});

test('CP-WEB-AUTH-152 una cuenta sin contraseña recibe desde el login el link para crearla', async ({
  page,
  baseURL,
}) => {
  const user = await registerViaApi(String(baseURL), {
    firstName: 'Sin',
    lastName: 'Clave',
  });
  // No hay API para dejar una cuenta sin credencial.
  psql(
    `DELETE FROM user_credentials WHERE user_id=(SELECT id FROM users WHERE email='${user.email}')`,
  );

  await page.goto('/login');
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(user.password);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await page
    .getByRole('button', { name: 'Enviarme el enlace para crearla' })
    .click();

  await expect(page.getByRole('status')).toContainText(
    'Si el correo está registrado',
  );
  await expectMailWith(user.email, '/auth/set-password');
});
