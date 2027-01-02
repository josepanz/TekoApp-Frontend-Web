/**
 * Suite: M2 Catalogos - CRUD de categorias (admin) reflejado en la vista cliente, contra el
 * backend REAL de e2e.
 * Casos: CP-WEB-CAT-101..103 (ver test/qa/casos/CP-CAT.md)
 * Tipo: e2e (+ a11y)   Prioridad: P0
 * Precondiciones: stack e2e del Backend arriba y sembrado; fixtures admin y cliente_a. Los
 *   nombres de categoria son unicos por corrida (`E2E-<runId>`) y se limpian al final.
 * Trazabilidad: plan maestro M2; contrato W1 (mutaciones de categorias exigen permiso, la
 *   categoria oculta no se ve para no admin).
 */
import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import {
  loginUi,
  newBffContext,
  scanA11y,
  setTheme,
  settle,
  visit,
  captureScreen,
} from './support';

const RUN_ID = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
const NAME = `E2E-${RUN_ID}`;
const NAME_EDITED = `${NAME}-editada`;

async function optionNames(page: Page): Promise<string[]> {
  await page.getByLabel('Categoría').click();
  // Espera a que carguen las opciones: leerlas apenas abre el select puede devolver [] (flaky de
  // test visto en la corrida 2 del 2026-10-13: las categorias llegan por una request aparte).
  await expect(page.getByRole('option').first()).toBeVisible();
  const names = await page.getByRole('option').allInnerTexts();
  await page.keyboard.press('Escape');
  return names.map((n) => n.trim());
}

async function openSolicitar(page: Page): Promise<string[]> {
  await page.goto('/solicitar');
  await captureScreen(page, 'solicitar');
  await expect(page.getByLabel('Categoría')).toBeVisible();
  return optionNames(page);
}

test.describe.serial('M2 Categorias: admin -> vista cliente', () => {
  test('CP-WEB-CAT-101 admin crea, edita, oculta y borra una categoria y el cliente lo ve reflejado', async ({
    browser,
    page,
  }) => {
    // Cliente en un contexto aparte (sesion independiente).
    const clientCtx = await browser.newContext();
    const clientPage = await clientCtx.newPage();
    await loginUi(clientPage, 'cliente_a');

    await loginUi(page, 'admin');
    await visit(page, '/admin/categories', 'admin-categories');

    await test.step('crear', async () => {
      await page.getByRole('button', { name: 'Nueva categoría' }).click();
      await page.getByLabel('Nombre').fill(NAME);
      await page.getByRole('button', { name: 'Crear categoría' }).click();
      await expect(
        page.getByRole('cell', { name: NAME, exact: true }),
      ).toBeVisible();
      await scanA11y(page, 'admin-categories-tras-crear');
      expect(await openSolicitar(clientPage)).toContain(NAME);
    });

    await test.step('editar', async () => {
      await page
        .getByRole('row', { name: new RegExp(NAME) })
        .getByRole('button', { name: 'Acciones de la fila' })
        .click();
      await page.getByRole('menuitem', { name: 'Editar' }).click();
      await page.getByLabel('Nombre').fill(NAME_EDITED);
      await page.getByRole('button', { name: 'Guardar cambios' }).click();
      await expect(
        page.getByRole('cell', { name: NAME_EDITED, exact: true }),
      ).toBeVisible();
      const names = await openSolicitar(clientPage);
      expect(names).toContain(NAME_EDITED);
      expect(names).not.toContain(NAME);
    });

    await test.step('ocultar: el cliente deja de verla', async () => {
      await page
        .getByRole('switch', { name: `Ocultar ${NAME_EDITED}` })
        .click();
      await expect(
        page.getByRole('switch', { name: `Mostrar ${NAME_EDITED}` }),
      ).toBeVisible();
      expect(await openSolicitar(clientPage)).not.toContain(NAME_EDITED);
    });

    await test.step('borrar', async () => {
      await page
        .getByRole('row', { name: new RegExp(NAME_EDITED) })
        .getByRole('button', { name: 'Acciones de la fila' })
        .click();
      await page.getByRole('menuitem', { name: 'Eliminar' }).click();
      await page
        .getByRole('alertdialog')
        .getByRole('button', { name: 'Eliminar' })
        .click();
      await expect(
        page.getByRole('cell', { name: NAME_EDITED, exact: true }),
      ).toHaveCount(0);
      expect(await openSolicitar(clientPage)).not.toContain(NAME_EDITED);
    });

    await clientCtx.close();
  });

  test('CP-WEB-CAT-102 un 400 del backend (nombre > 100 caracteres) se muestra como error del campo Nombre', async ({
    page,
  }) => {
    await loginUi(page, 'admin');
    await page.goto('/admin/categories');
    await captureScreen(page, 'admin-categories');
    await page.getByRole('button', { name: 'Nueva categoría' }).click();
    await page.getByLabel('Nombre').fill('x'.repeat(101));
    await page.getByRole('button', { name: 'Crear categoría' }).click();
    await expect(
      page.getByText(/must be shorter than or equal to 100 characters/),
    ).toBeVisible();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});

test.describe
  .serial('M2 Tabla admin de categorias con muchos registros', () => {
  const created: string[] = [];
  let admin: APIRequestContext;
  const TOTAL = 25;

  test.beforeAll(async ({ baseURL }) => {
    admin = await newBffContext(baseURL!, 'admin');
    for (let i = 0; i < TOTAL; i++) {
      const res = await admin.post('/api/backend/admin/categories', {
        data: { name: `E2E-${RUN_ID}-p${String(i).padStart(2, '0')}` },
      });
      expect(res.status()).toBe(201);
      const body = (await res.json()) as { data: { referenceId: string } };
      created.push(body.data.referenceId);
    }
  });

  test.afterAll(async () => {
    for (const referenceId of created) {
      await admin.delete(`/api/backend/admin/categories/${referenceId}`);
    }
    await admin.dispose();
  });

  // DEF-WEB-002 (corregido, contrato DEF-BE-012): `GET /categories/all` pagina y la tabla usa
  // paginacion server-side (10 por pagina).
  test('CP-WEB-CAT-103 la tabla admin de categorias pagina (no renderiza todo de una vez)', async ({
    page,
  }) => {
    await loginUi(page, 'admin');
    await visit(page, '/admin/categories', 'admin-categories-muchas');
    const rows = await page.getByRole('row').count();
    expect(rows, 'filas renderizadas (incluye encabezado)').toBeLessThanOrEqual(
      11,
    );
    const next = page.getByRole('button', { name: 'Página siguiente' });
    await expect(next).toBeVisible();
    await expect(page.getByText(/^Página 1 de \d+$/)).toBeVisible();
    await next.click();
    await expect(page.getByText(/^Página 2 de \d+$/)).toBeVisible();
    expect(await page.getByRole('row').count()).toBeLessThanOrEqual(11);
  });

  // DEF-WEB-003 (corregido): el badge "Visible" usa el token success-text (AA en claro y oscuro).
  test('CP-WEB-A11Y-009 /admin/categories sin violaciones axe serious/critical en claro y oscuro', async ({
    page,
  }) => {
    await loginUi(page, 'admin');
    for (const scheme of ['light', 'dark'] as const) {
      await setTheme(page, scheme);
      await page.goto('/admin/categories');
      await captureScreen(page, 'admin-categories');
      await settle(page);
      await expect(page.locator('html')).toHaveClass(new RegExp(scheme));
      await expect(page.getByText('Visible').first()).toBeVisible();
      expect(
        await scanA11y(page, `admin-categories-${scheme}`),
        `violaciones serious/critical (${scheme})`,
      ).toBe(0);
    }
  });
});
