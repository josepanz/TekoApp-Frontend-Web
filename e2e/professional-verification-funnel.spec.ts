import { expect, test } from '@playwright/test';

// Embudo completo de captación de oferta (I-03 del WORKPLAN de hardening): un usuario se postula
// como profesional y un admin lo verifica. El fake-backend solo tiene una cuenta (Ana), así que
// "quien se postula" y "el admin que verifica" son la misma cuenta cambiando de modo — no hay
// forma de simular dos usuarios distintos con este fake-backend (contra el fake-backend, no el
// backend real — ver rules/test.md).
test.describe('Postulación → verificación de profesional', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('ana@tekoapp.com.py');
    await page.getByLabel('Contraseña', { exact: true }).fill('Sup3rSecreto!');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    // Aterrizaje por rol: la cuenta admin:all entra a /admin; estos flujos son del modo cliente.
    await expect(page).toHaveURL('/admin');
    await page.goto('/');
  });

  test('postula, queda pendiente y el staff la verifica', async ({ page }) => {
    await page
      .getByRole('link', { name: 'Postulate como profesional' })
      .click();
    await expect(page).toHaveURL('/postularme-como-profesional');

    // No se asume un nombre de categoría puntual: admin-categories.spec.ts corre en el mismo
    // proceso de fake-backend y puede haber creado/eliminado categorías antes que este test — se
    // elige la primera opción disponible, sea cual sea (mismo criterio que
    // client-solicitar.spec.ts).
    await page.getByLabel('Categoría').click();
    await page.getByRole('option').first().click();
    await page
      .getByLabel('Descripción')
      .fill('Reparaciones eléctricas residenciales, más de 5 años de oficio');
    await page.getByLabel('Tarifa por hora').fill('60000');

    // Se espera la respuesta real del POST en vez de asumir a qué pantalla lleva el éxito: el
    // propio formulario invalida la query de "mi perfil profesional" al confirmar, y eso puede
    // redirigir a /pro antes de que la card de éxito llegue a pintarse — una carrera entre dos
    // estados igualmente válidos. Lo único estable de verificar acá es que la postulación se
    // guardó.
    const [response] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.request().method() === 'POST' &&
          res.url().endsWith('/api/backend/professionals'),
      ),
      page.getByRole('button', { name: 'Enviar postulación' }).click(),
    ]);
    expect(response.ok()).toBe(true);

    // El staff ve la postulación en la cola de profesionales, pendiente y sin verificar.
    await page.goto('/admin/professionals');
    const row = page.getByRole('row', { name: /Ana Test/ });
    await expect(row).toBeVisible();
    await expect(row.getByText('Pendiente')).toBeVisible();
    await expect(row.getByText('Sin verificar', { exact: true })).toBeVisible();

    // El staff la verifica.
    await row.getByRole('button', { name: 'Verificar' }).click();
    await page.getByRole('button', { name: 'Confirmar' }).click();

    await expect(row.getByText('Verificado', { exact: true })).toBeVisible();

    // Suspende desde el detalle (motivo obligatorio), reactiva (motivo obligatorio) y el historial
    // registra las transiciones, la mas reciente primero.
    await row.getByRole('cell').first().click();
    await expect(page).toHaveURL(/\/admin\/professionals\/professional-/);
    await expect(page.getByRole('tab', { name: 'Historial' })).toBeVisible();
    await page.getByRole('button', { name: 'Suspender', exact: true }).click();
    await page.getByRole('button', { name: 'Confirmar suspensión' }).click();
    await expect(page.getByText('El motivo es obligatorio')).toBeVisible();
    await page.getByLabel('Motivo').fill('Conducta reportada');
    await page.getByRole('button', { name: 'Confirmar suspensión' }).click();
    await page.getByRole('button', { name: 'Reactivar' }).click();
    await page.getByLabel('Motivo').fill('Apelación aceptada');
    await page.getByRole('button', { name: 'Confirmar reactivación' }).click();
    await expect(page.getByRole('button', { name: 'Reactivar' })).toBeHidden();

    await page.getByRole('tab', { name: 'Historial' }).click();
    const history = page.getByRole('table', { name: 'Historial de estados' });
    await expect(history.getByRole('row')).toHaveCount(4);
    await expect(history.getByRole('row').nth(1)).toContainText(
      'Apelación aceptada',
    );
    await expect(history.getByRole('row').nth(2)).toContainText(
      'Conducta reportada',
    );
  });
});
