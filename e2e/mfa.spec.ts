/**
 * Suite: verificación en dos pasos (login y pantalla de seguridad) contra el fake-backend.
 * Casos: CP-WEB-MFA-020..023 (ver test/qa/casos/CP-MFA.md)
 * Tipo: e2e   Prioridad: P0
 * Precondiciones: fake-backend (`e2e/fake-backend/mfa.mjs`) + build de Next
 * Trazabilidad: AUTH-1 slice 6 (contrato `/auth/login/mfa` y `/auth/mfa`)
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const FAKE_BACKEND = 'http://127.0.0.1:4000';

async function passwordStep(page: Page, email = 'mfa@tekoapp.com.py') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill('Sup3rSecreto!');
  await page.getByRole('button', { name: 'Ingresar' }).click();
}

async function expectNoSeriousViolations(page: Page) {
  const axe = await new AxeBuilder({ page }).analyze();
  expect(
    axe.violations.filter((v) =>
      ['serious', 'critical'].includes(v.impact ?? ''),
    ),
  ).toEqual([]);
}

const cookieNames = async (page: Page) =>
  (await page.context().cookies()).map((c) => c.name);

test.describe('Login con verificación en dos pasos', () => {
  test('pide el código, avisa si es inválido y entra con el correcto', async ({
    page,
  }) => {
    await passwordStep(page);
    const code = page.getByLabel('Código', { exact: true });
    await expect(code).toBeVisible();
    // Sin sesión todavía y el desafío fuera del alcance del JavaScript de la página.
    expect(await cookieNames(page)).not.toContain('accessToken');
    expect(await page.evaluate(() => document.cookie)).not.toContain(
      'mfaChallenge',
    );
    await expectNoSeriousViolations(page);

    await code.fill('000000');
    await page.getByRole('button', { name: 'Verificar' }).click();
    await expect(page.getByText('El código no es válido')).toBeVisible();

    await code.fill('123456');
    await page.getByRole('button', { name: 'Verificar' }).click();
    await expect(page).toHaveURL('/admin');
    expect(await cookieNames(page)).toContain('accessToken');
    expect(await cookieNames(page)).not.toContain('mfaChallenge');
  });

  test('entra con un código de recuperación', async ({ page }) => {
    await passwordStep(page);
    await page
      .getByRole('button', { name: 'Usar un código de recuperación' })
      .click();
    await page.getByLabel('Código de recuperación').fill('abcde-fgh23');
    await page.getByRole('button', { name: 'Verificar' }).click();
    await expect(page).toHaveURL('/admin');
  });

  test('con el desafío vencido vuelve a pedir la contraseña', async ({
    page,
  }) => {
    await passwordStep(page);
    await page.getByLabel('Código', { exact: true }).fill('999999');
    await page.getByRole('button', { name: 'Verificar' }).click();
    await expect(
      page.getByText('El paso de verificación venció'),
    ).toBeVisible();
    await expect(page.getByLabel('Contraseña', { exact: true })).toHaveValue(
      '',
    );
  });
});

test.describe('Seguridad del perfil', () => {
  test('activa, muestra los códigos una vez y desactiva', async ({
    page,
    request,
  }) => {
    await request.post(`${FAKE_BACKEND}/__test__/mfa`, {
      data: { enabled: false },
    });
    await passwordStep(page, 'ana@tekoapp.com.py');
    await expect(page).toHaveURL('/admin');
    await page.goto('/perfil');
    await page.getByRole('link', { name: 'Administrar' }).click();
    await expect(page).toHaveURL('/perfil/seguridad');

    await page.getByRole('button', { name: 'Activar' }).click();
    await page.getByLabel('Contraseña actual').fill('Sup3rSecreto!');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(
      page.getByRole('img', { name: 'Código QR para la app autenticadora' }),
    ).toBeVisible();
    await expect(page.getByTestId('mfa-secret')).toHaveText(
      'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP',
    );
    await expectNoSeriousViolations(page);
    await page.getByLabel('Código de la app').fill('123456');
    await page.getByRole('button', { name: 'Activar verificación' }).click();

    const codes = page.getByRole('list', { name: 'Códigos de recuperación' });
    await expect(codes.getByRole('listitem')).toHaveCount(10);
    await expect(page.getByRole('button', { name: 'Listo' })).toBeDisabled();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar' }).click();
    expect((await download).suggestedFilename()).toBe(
      'tekoapp-codigos-de-recuperacion.txt',
    );
    await page
      .getByRole('checkbox', {
        name: 'Ya guardé los códigos en un lugar seguro',
      })
      .click();
    await page.getByRole('button', { name: 'Listo' }).click();
    await expect(page.getByText('Activada', { exact: true })).toBeVisible();
    await expect(codes).toBeHidden();

    await page.getByRole('button', { name: 'Desactivar' }).click();
    await page.getByLabel('Contraseña actual').fill('Sup3rSecreto!');
    await page.getByLabel('Código de la app').fill('123456');
    await page.getByRole('button', { name: 'Desactivar verificación' }).click();
    await expect(page.getByText('Desactivada', { exact: true })).toBeVisible();
  });
});
