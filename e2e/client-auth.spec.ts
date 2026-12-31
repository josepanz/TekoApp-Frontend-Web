/**
 * Suite: el BFF se identifica ante el backend con su token de cliente.
 * Casos: CP-WEB-M2M-100 (ver test/qa/casos/CP-M2M.md)
 * Tipo: e2e   Prioridad: P0
 * Precondiciones: fake-backend (exige el Bearer en las rutas previas y emite los tokens) + build de Next
 */
import { expect, test } from '@playwright/test';

const FAKE = 'http://127.0.0.1:4000';

test('CP-WEB-M2M-100 inicia sesión aunque el backend haya dejado de aceptar el token cacheado', async ({
  page,
  request,
}) => {
  // Arrange: el BFF ya tiene un token (la pantalla de login lee la configuración del captcha).
  await page.goto('/login');
  await request.post(`${FAKE}/__test__/client-tokens/revoke`);

  // Act
  await page.getByLabel('Email').fill('ana@tekoapp.com.py');
  await page.getByLabel('Contraseña', { exact: true }).fill('Sup3rSecreto!');
  await page.getByRole('button', { name: 'Ingresar' }).click();

  // Assert
  await expect(page).toHaveURL('/admin');
});
