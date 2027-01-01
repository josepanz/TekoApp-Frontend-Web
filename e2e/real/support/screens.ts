/**
 * Capturas de evidencia del e2e real (openspec/ecosystem/qa-doc-standard.md §3.8.2): un `fullPage` por pantalla visitada,
 * en `test/qa/informes/artefactos/<corrida>/screens/` (gitignoreado). Nunca hace fallar un test.
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Page } from '@playwright/test';

let seq = 0;

/** Carpeta de la corrida: `E2E_REAL_RUN` (ej. `e2e-real-run2`) o `e2e-real` por defecto. */
function screensDir(): string {
  const run = process.env.E2E_REAL_RUN ?? 'e2e-real';
  return resolve(
    process.cwd(),
    'test',
    'qa',
    'informes',
    'artefactos',
    run,
    'screens',
  );
}

/** Guarda `<NNN>-<name>.png` (fullPage) de la pagina actual. Los errores de captura se ignoran. */
export async function captureScreen(page: Page, name: string): Promise<void> {
  try {
    if (page.isClosed()) return;
    await page.waitForLoadState('load');
    await page
      .waitForLoadState('networkidle', { timeout: 3_000 })
      .catch(() => {});
    const dir = screensDir();
    mkdirSync(dir, { recursive: true });
    const slug = name.replace(/[^a-z0-9._-]+/gi, '_').replace(/^_+|_+$/g, '');
    seq += 1;
    await page.screenshot({
      path: resolve(dir, `${String(seq).padStart(3, '0')}-${slug}.png`),
      fullPage: true,
      animations: 'disabled',
    });
  } catch {
    /* la evidencia visual nunca debe romper el test */
  }
}
