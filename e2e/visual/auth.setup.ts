/**
 * Suite: setup de sesión para la regresión visual (login una sola vez, storageState compartido).
 * Casos: soporte de CP-WEB-VIS (ver test/qa/casos/CP-VIS.md)
 * Tipo: e2e (setup)   Prioridad: P2
 * Precondiciones: fake-backend con FAKE_SEED=visual (playwright.visual.config.ts)
 * Trazabilidad: openspec/ecosystem/qa-doc-standard.md §3.8
 */
import { expect, test as setup } from '@playwright/test';

setup('inicia sesión como admin y guarda el estado', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('ana@tekoapp.com.py');
  await page.getByLabel('Contraseña', { exact: true }).fill('Sup3rSecreto!');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page).toHaveURL('/admin');
  await page.context().storageState({ path: 'e2e/visual/.auth/state.json' });
});
