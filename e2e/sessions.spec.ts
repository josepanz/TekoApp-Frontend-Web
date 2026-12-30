/**
 * Suite: pantalla "Dispositivos" contra el fake-backend.
 * Casos: CP-WEB-SES-020..022 (ver test/qa/casos/CP-SES.md)
 * Tipo: e2e   Prioridad: P1
 * Precondiciones: fake-backend (`e2e/fake-backend/server.mjs`) + build de Next
 * Trazabilidad: AUTH-1 slice 3 (contrato `/auth/sessions`)
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function openSessions(page: Page) {
  await page.goto('/login');
  await page.getByLabel('Email').fill('ana@tekoapp.com.py');
  await page.getByLabel('Contraseña', { exact: true }).fill('Sup3rSecreto!');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page).toHaveURL('/admin');
  await page.goto('/perfil');
  await page.getByRole('link', { name: 'Ver sesiones activas' }).click();
  await expect(page).toHaveURL('/perfil/sesiones');
}

const list = (page: Page) =>
  page.getByRole('list', { name: 'Sesiones activas' }).getByRole('listitem');

test.describe('Dispositivos', () => {
  test('lista las sesiones, cierra una y cierra las demás', async ({
    page,
  }) => {
    await openSessions(page);
    await expect(list(page)).toHaveCount(4);
    await expect(page.getByText('Este dispositivo')).toBeVisible();
    const axe = await new AxeBuilder({ page }).analyze();
    expect(
      axe.violations.filter((v) =>
        ['serious', 'critical'].includes(v.impact ?? ''),
      ),
    ).toEqual([]);

    await page
      .getByRole('button', { name: 'Cerrar la sesión de Safari en iOS' })
      .click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Cerrar sesión' })
      .click();
    await expect(list(page)).toHaveCount(3);

    await page
      .getByRole('button', { name: 'Cerrar las demás sesiones' })
      .click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Cerrar las demás' })
      .click();
    await expect(list(page)).toHaveCount(1);
  });

  test('el diálogo se maneja con teclado y devuelve el foco', async ({
    page,
  }) => {
    await openSessions(page);
    const trigger = page.getByRole('button', {
      name: 'Cerrar la sesión de Safari en iOS',
    });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('alertdialog')).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('cerrar la sesión de este dispositivo lleva al login', async ({
    page,
  }) => {
    await openSessions(page);
    await page
      .getByRole('button', { name: 'Cerrar la sesión de Chrome en Windows' })
      .click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Cerrar sesión' })
      .click();
    await expect(page).toHaveURL(/\/login/);
  });
});
