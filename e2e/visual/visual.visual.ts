/**
 * Suite: regresión visual por pantalla x viewport x tema (toHaveScreenshot) contra el fake-backend.
 * Casos: CP-WEB-VIS-001..006 (ver test/qa/casos/CP-VIS.md); CP-WEB-CAP-040 y 059 (CP-CAP.md)
 * Tipo: e2e visual   Prioridad: P2
 * Precondiciones: `pnpm test:visual` (fake-backend FAKE_SEED=visual, build standalone, baselines Windows/Chromium)
 * Trazabilidad: openspec/ecosystem/qa-doc-standard.md §3.8
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { setTheme } from '../real/support';
import { stubTurnstile } from '../turnstile-stub';
import { SCREENS, TABLE_STATES } from './screens';

const VIEWPORTS = {
  movil: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 },
} as const;
const THEMES = ['claro', 'oscuro'] as const;
const THEME_KEY = { claro: 'light', oscuro: 'dark' } as const;
const FAKE_BACKEND = `http://127.0.0.1:${process.env.VISUAL_FAKE_BACKEND_PORT ?? 4100}`;

// Set de revisión del orquestador (fuera del repo): si está definida, cada captura se guarda también ahí.
const REVIEW_DIR = process.env.VISUAL_REVIEW_DIR;

async function prepare(page: Page, ready?: string) {
  await page.waitForLoadState('load');
  await page
    .waitForLoadState('networkidle', { timeout: 5_000 })
    .catch(() => {});
  if (ready) await expect(page.getByText(ready).first()).toBeVisible();
  // Fuentes cargadas antes de la captura (Poppins vía next/font).
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() => page.evaluate(() => document.fonts.status))
    .toBe('loaded');
  // Sin skeletons en pantalla.
  await expect(page.locator('[data-slot="skeleton"]'))
    .toHaveCount(0, { timeout: 5_000 })
    .catch(() => {});
}

async function capture(page: Page, file: string) {
  await expect(page).toHaveScreenshot(`${file}.png`, {
    fullPage: true,
    animations: 'disabled',
    caret: 'hide',
    maxDiffPixelRatio: 0.01,
    mask: [page.locator('[data-visual-mask], time')],
  });
  if (REVIEW_DIR) {
    mkdirSync(REVIEW_DIR, { recursive: true });
    await page.screenshot({
      path: resolve(REVIEW_DIR, `${file}.png`),
      fullPage: true,
      animations: 'disabled',
      caret: 'hide',
    });
  }
}

for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
  for (const theme of THEMES) {
    test.describe(`${vpName} / ${theme}`, () => {
      const newPage = async (
        browser: import('@playwright/test').Browser,
        baseURL: string | undefined,
        anonymous: boolean,
      ) => {
        const context = await browser.newContext({
          baseURL,
          viewport: vp,
          locale: 'es-PY',
          timezoneId: 'America/Asuncion',
          colorScheme: theme === 'claro' ? 'light' : 'dark',
          storageState: anonymous
            ? { cookies: [], origins: [] }
            : 'e2e/visual/.auth/state.json',
        });
        const page = await context.newPage();
        await setTheme(page, THEME_KEY[theme]);
        return { context, page };
      };

      for (const screen of SCREENS) {
        test(`${screen.name}`, async ({ browser, baseURL }) => {
          const { context, page } = await newPage(
            browser,
            baseURL,
            !!screen.anonymous,
          );
          await page.goto(screen.path);
          if (screen.ready) {
            await expect(page.getByText(screen.ready).first()).toBeVisible();
          }
          await screen.action?.(page);
          await prepare(page, screen.ready);
          await capture(page, `${screen.name}__${vpName}__${theme}`);
          await context.close();
        });
      }

      // Login y registro con el captcha activo (widget simulado por el fake-backend).
      for (const name of ['login', 'register'] as const) {
        test(`${name}-captcha`, async ({ browser, baseURL, request }) => {
          await request.post(`${FAKE_BACKEND}/__test__/captcha`, {
            data: { mode: 'enforce' },
          });
          const { context, page } = await newPage(browser, baseURL, true);
          await page.goto(`/${name}`);
          await expect(
            page.frameLocator('iframe[title="captcha"]').getByRole('status'),
          ).toHaveText('Captcha simulado: verificado');
          await prepare(page);
          await capture(page, `${name}-captcha__${vpName}__${theme}`);
          await context.close();
          await request.post(`${FAKE_BACKEND}/__test__/captcha`, {
            data: { mode: 'off' },
          });
        });
      }

      // Modo host: el proveedor (doble) se dibuja en la página con el tema de la app y a lo ancho.
      test('login-captcha-host', async ({ browser, baseURL, request }) => {
        await request.post(`${FAKE_BACKEND}/__test__/captcha`, {
          data: { mode: 'enforce', host: true },
        });
        const { context, page } = await newPage(browser, baseURL, true);
        await stubTurnstile(page);
        await page.goto('/login');
        await expect(page.getByText('Proveedor simulado')).toBeVisible();
        await expect(
          page
            .frameLocator('iframe[title="captcha"]')
            .getByRole('status', { includeHidden: true }),
        ).toHaveAttribute('data-issued', '1');
        await prepare(page);
        await capture(page, `login-captcha-host__${vpName}__${theme}`);
        await context.close();
        await request.post(`${FAKE_BACKEND}/__test__/captcha`, {
          data: { mode: 'off' },
        });
      });

      for (const state of TABLE_STATES) {
        test(`admin-users-${state}`, async ({ browser, baseURL }) => {
          const { context, page } = await newPage(browser, baseURL, false);
          await page.route('**/api/backend/admin/users?*', (route) =>
            state === 'vacio'
              ? route.fulfill({
                  status: 200,
                  contentType: 'application/json',
                  body: JSON.stringify({
                    data: [],
                    pagination: {
                      total: 0,
                      page: 1,
                      pageSize: 10,
                      totalPages: 0,
                    },
                  }),
                })
              : route.fulfill({
                  status: 500,
                  contentType: 'application/json',
                  body: JSON.stringify({ message: 'Error interno' }),
                }),
          );
          await page.goto('/admin/users');
          await prepare(page);
          await capture(page, `admin-users-${state}__${vpName}__${theme}`);
          await context.close();
        });
      }
    });
  }
}
