/**
 * Suite: accesibilidad (axe) por pantalla x viewport x tema contra el fake-backend.
 * Casos: CP-WEB-VIS-011 (axe sin violaciones serious/critical en cada pantalla del catálogo visual)
 * Tipo: e2e a11y   Prioridad: P2
 * Precondiciones: `pnpm test:visual` (fake-backend FAKE_SEED=visual, build standalone)
 * Trazabilidad: openspec/ecosystem/qa-doc-standard.md §3.8 y .claude/rules/accessibility.md (WCAG 2.1 AA)
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { setTheme } from '../real/support';
import { SCREENS } from './screens';

const VIEWPORTS = {
  movil: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 },
} as const;
const THEMES = ['claro', 'oscuro'] as const;
const THEME_KEY = { claro: 'light', oscuro: 'dark' } as const;

for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
  for (const theme of THEMES) {
    test.describe(`a11y ${vpName} / ${theme}`, () => {
      for (const screen of SCREENS) {
        test(`${screen.name}`, async ({ browser, baseURL }) => {
          const context = await browser.newContext({
            baseURL,
            viewport: vp,
            locale: 'es-PY',
            timezoneId: 'America/Asuncion',
            colorScheme: theme === 'claro' ? 'light' : 'dark',
            storageState: screen.anonymous
              ? { cookies: [], origins: [] }
              : 'e2e/visual/.auth/state.json',
          });
          const page = await context.newPage();
          await setTheme(page, THEME_KEY[theme]);
          await page.goto(screen.path);
          if (screen.ready) {
            await expect(page.getByText(screen.ready).first()).toBeVisible();
          }
          await screen.action?.(page);
          await page
            .waitForLoadState('networkidle', { timeout: 5_000 })
            .catch(() => {});
          await expect(page.locator('[data-slot="skeleton"]'))
            .toHaveCount(0, { timeout: 5_000 })
            .catch(() => {});
          // Sin transiciones en curso: axe mediría colores intermedios (falso positivo de contraste).
          await page
            .waitForFunction(
              () =>
                document
                  .getAnimations()
                  .every(
                    (a) =>
                      a.playState !== 'running' ||
                      a.effect?.getComputedTiming().iterations === Infinity,
                  ),
              undefined,
              { timeout: 3_000 },
            )
            .catch(() => {});

          const results = await new AxeBuilder({ page }).analyze();
          const bad = results.violations
            .filter((v) => v.impact === 'serious' || v.impact === 'critical')
            .map((v) => ({
              id: v.id,
              impact: v.impact,
              nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
            }));
          expect(bad, JSON.stringify(bad, null, 2)).toEqual([]);
          await context.close();
        });
      }
    });
  }
}
