/**
 * Suite: registro y "olvidé mi contraseña" con confirmación uniforme, contra el fake-backend (CI).
 * Casos: CP-WEB-ENUM-011..012 (ver test/qa/casos/CP-ENUM.md)
 * Tipo: e2e   Prioridad: P0
 * Precondiciones: fake-backend (`e2e/fake-backend/server.mjs`) + build de Next
 * Trazabilidad: AUTH-1 (las rutas públicas de cuenta no revelan si un correo existe)
 */
import { expect, test } from '@playwright/test';

test.describe('Cuentas sin enumeración', () => {
  test('CP-WEB-ENUM-011 el registro pide revisar el correo, sin decir si la cuenta existía', async ({
    page,
  }) => {
    await page.goto('/register');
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
    await expect(page).toHaveURL(/\/register$/);
  });

  test('CP-WEB-ENUM-012 "olvidé mi contraseña" confirma de forma neutra', async ({
    page,
  }) => {
    await page.goto('/auth/forgot-password');
    await page.getByLabel('Email').fill('nadie@tekoapp.com.py');
    await page.getByRole('button', { name: 'Enviar enlace' }).click();

    await expect(page.getByRole('status')).toContainText(
      'Si el correo está registrado',
    );
  });
});
