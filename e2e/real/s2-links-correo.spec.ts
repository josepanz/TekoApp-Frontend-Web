/**
 * Suite: links de correo de cuenta (verificar correo, restablecer y crear contraseña).
 * Casos: CP-WEB-AUTH-145..147 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: e2e + a11y   Prioridad: P0
 * Precondiciones: stack e2e del Backend arriba (incluye MailHog en el puerto 58025) con
 *   `FRONTEND_URL` apuntando a esta Web.
 */
import { expect, test } from '@playwright/test';
import { registerViaApi, scanA11y, settle } from './support';

const MAILHOG = process.env.E2E_MAILHOG_URL ?? 'http://localhost:58025';
const NEW_PASSWORD = 'Otra-Clave-E2e-9!';

interface MailhogSearch {
  items: { Content: { Body: string } }[];
}

/** Espera el correo y devuelve la URL (con token) de la ruta pedida. */
async function mailedLink(email: string, path: string): Promise<string> {
  const pattern = new RegExp(`${path}\\?token=([A-Za-z0-9._-]+)`);
  let link = '';
  await expect
    .poll(
      async () => {
        const response = await fetch(
          `${MAILHOG}/api/v2/search?kind=to&query=${encodeURIComponent(email)}`,
        );
        const { items } = (await response.json()) as MailhogSearch;
        for (const item of items) {
          // El cuerpo viaja en quoted-printable.
          const body = item.Content.Body.replace(/=\r?\n/g, '').replace(
            /=3D/g,
            '=',
          );
          const match = pattern.exec(body);
          if (match) link = `${path}?token=${match[1]}`;
        }
        return link;
      },
      { timeout: 15_000, message: `correo con ${path}` },
    )
    .not.toBe('');
  return link;
}

test('CP-WEB-AUTH-145 el link de verificación activa la cuenta, limpia la URL y no sirve dos veces', async ({
  page,
  baseURL,
}) => {
  const user = await registerViaApi(
    String(baseURL),
    {
      firstName: 'Verifica',
      lastName: 'Link',
    },
    { verify: false },
  );
  const link = await mailedLink(user.email, '/auth/verify-email/confirm');

  const response = await page.goto(link);
  expect(response?.headers()['referrer-policy']).toBe('no-referrer');
  await expect(page.getByText('Correo verificado')).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/verify-email\/confirm$/);
  await settle(page);
  await scanA11y(page, 'verify-email-ok');

  await page.goto(link);
  await expect(
    page.getByRole('heading', { name: 'Este enlace ya no sirve' }),
  ).toBeVisible();
});

test('CP-WEB-AUTH-146 el link de recuperación cambia la contraseña una sola vez', async ({
  page,
  request,
  baseURL,
}) => {
  const user = await registerViaApi(
    String(baseURL),
    {
      firstName: 'Restablece',
      lastName: 'Link',
    },
    { verify: false },
  );
  await page.goto(await mailedLink(user.email, '/auth/verify-email/confirm'));
  await expect(page.getByText('Correo verificado')).toBeVisible();

  const sent = await request.post(
    '/api/backend/auth/email/send-password-reset',
    { data: { email: user.email } },
  );
  expect(sent.ok()).toBe(true);
  const link = await mailedLink(user.email, '/auth/reset-password');

  const submit = async () => {
    await page.getByLabel('Nueva contraseña').fill(NEW_PASSWORD);
    await page.getByLabel('Confirmar contraseña').fill(NEW_PASSWORD);
    await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  };

  await page.goto(link);
  await expect(page).toHaveURL(/\/auth\/reset-password$/);
  await settle(page);
  await scanA11y(page, 'reset-password');
  await submit();
  await expect(page.getByText('Contraseña guardada')).toBeVisible();

  const login = await request.post('/api/auth/login', {
    data: { email: user.email, password: NEW_PASSWORD },
  });
  expect(login.ok()).toBe(true);

  await page.context().clearCookies();
  await page.goto(link);
  await submit();
  await expect(
    page.getByRole('heading', { name: 'Este enlace ya no sirve' }),
  ).toBeVisible();
});

test('CP-WEB-AUTH-147 un token inválido al crear la contraseña ofrece pedir otro link', async ({
  page,
}) => {
  await page.goto('/auth/set-password?token=no-es-un-token');
  await page.getByLabel('Nueva contraseña').fill(NEW_PASSWORD);
  await page.getByLabel('Confirmar contraseña').fill(NEW_PASSWORD);
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();

  await expect(
    page.getByRole('heading', { name: 'Este enlace ya no sirve' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Enviar enlace nuevo' }),
  ).toBeVisible();
});
