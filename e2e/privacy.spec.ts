/**
 * Suite: página pública de la política de privacidad.
 * Casos: CP-WEB-LEG-100..101 (ver test/qa/casos/CP-LEG.md)
 * Tipo: e2e   Prioridad: P1
 * Precondiciones: fake-backend (documento fijo, exige el token de cliente) + build de Next
 */
import { expect, test } from '@playwright/test';

test('CP-WEB-LEG-100 muestra la política vigente sin iniciar sesión', async ({
  page,
}) => {
  await page.goto('/privacidad');

  await expect(page).toHaveURL('/privacidad');
  await expect(
    page.getByRole('heading', { name: 'Política de privacidad' }),
  ).toBeVisible();
  await expect(page.getByText('15 de enero de 2026')).toBeVisible();
  const link = page.getByRole('link', { name: 'Leer la política completa' });
  await expect(link).toHaveAttribute(
    'href',
    'https://example.com/privacidad-v1.pdf',
  );
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
});

test('CP-WEB-LEG-101 abre la plantilla de ejemplo sin iniciar sesión', async ({
  page,
}) => {
  await page.goto('/privacidad/ejemplo');

  await expect(page).toHaveURL('/privacidad/ejemplo');
  await expect(page.getByRole('note')).toContainText('Documento de ejemplo');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex, nofollow',
  );
});
