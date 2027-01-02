import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Paleta de comandos del panel (Ctrl/Cmd+K) contra el fake-backend.
test.describe('Admin — Paleta de búsqueda', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('ana@tekoapp.com.py');
    await page.getByLabel('Contraseña', { exact: true }).fill('Sup3rSecreto!');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page).toHaveURL('/admin');
  });

  test('navega a una pantalla solo con el teclado y la recuerda', async ({
    page,
  }) => {
    await page.keyboard.press('Control+k');
    const input = page.getByRole('combobox');
    await expect(input).toBeFocused();

    await input.fill('categorias');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/admin/categories');
    // La URL cambia antes de que termine la animación de cierre: si Ctrl+K llega con la paleta
    // todavía abierta, no se vuelve a montar y conserva la búsqueda anterior (sin «Recientes»).
    await expect(input).toBeHidden();

    await page.keyboard.press('Control+k');
    await expect(
      page
        .getByRole('group', { name: 'Recientes' })
        .getByRole('option', { name: /Categorías/ }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(input).toBeHidden();
  });

  test('abre el alta de categoría y deja el foco en el formulario', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Búsqueda global' }).click();
    await page.getByRole('combobox').fill('crear categoria');
    await page.keyboard.press('Enter');

    const dialog = page.getByRole('dialog', { name: 'Nueva categoría' });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(':focus')).toHaveCount(1);
  });

  for (const [query, path, title] of [
    ['crear promocion', '/admin/promotions', 'Nueva promoción'],
    ['crear rol', '/admin/roles-permission', 'Nuevo rol'],
    ['crear notificacion', '/admin/notifications', 'Nueva notificación'],
  ]) {
    test(`abre «${title}» en su pantalla y limpia la URL al cerrar`, async ({
      page,
    }) => {
      await page.keyboard.press('Control+k');
      await page.getByRole('combobox').fill(query);
      await page.keyboard.press('Enter');

      await expect(page).toHaveURL(`${path}?create=1`);
      const dialog = page.getByRole('dialog', { name: title });
      await expect(dialog).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(path);
    });
  }

  test('abre las solicitudes de reembolso filtradas por pendientes', async ({
    page,
  }) => {
    await page.keyboard.press('Control+k');
    await page.getByRole('combobox').fill('pendientes');
    await page.getByRole('option', { name: /Revisar solicitudes/ }).click();

    await expect(page).toHaveURL('/admin/refund-requests?status=PENDING');
    const status = page.getByRole('combobox', { name: 'Estado' });
    await expect(status).toContainText('Pendiente');
    await status.click();
    await page.getByRole('option', { name: /Todos/ }).click();
    await expect(page).toHaveURL('/admin/refund-requests');
  });

  test('busca un usuario y abre su detalle', async ({ page }) => {
    await page.keyboard.press('Control+k');
    await page.getByRole('combobox').fill('ana');

    await page
      .getByRole('group', { name: 'Usuarios' })
      .getByRole('option')
      .first()
      .click();

    await expect(page).toHaveURL(/\/admin\/users\/.+/);
  });

  test('no tiene violaciones de accesibilidad con la paleta abierta', async ({
    page,
  }) => {
    await page.keyboard.press('Control+k');
    await page.getByRole('combobox').fill('ana');
    await expect(
      page.getByRole('group', { name: 'Usuarios' }).getByRole('option').first(),
    ).toBeVisible();
    await page.screenshot({ path: process.env.SHOT ?? 'test-results/p.png' });

    const { violations } = await new AxeBuilder({ page })
      .include('[role="dialog"]')
      .analyze();

    expect(violations).toEqual([]);
  });
});
