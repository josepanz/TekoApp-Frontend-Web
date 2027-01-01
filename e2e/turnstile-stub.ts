/**
 * Doble de `api.js` de Turnstile para el modo host: dibuja un recuadro según `theme`/`size`, entrega
 * un token y guarda las opciones de cada `render` en `window.__turnstileRenders`.
 */
import type { Page } from '@playwright/test';

export interface ProviderRender {
  theme?: string;
  size?: string;
  language?: string;
}

const SCRIPT = `
window.__turnstileRenders = window.__turnstileRenders || [];
window.turnstile = {
  render(slot, o) {
    window.__turnstileRenders.push({ theme: o.theme, size: o.size, language: o.language });
    const box = document.createElement('div');
    box.textContent = 'Proveedor simulado';
    const dark = o.theme === 'dark';
    box.style.cssText = 'box-sizing:border-box;height:65px;display:flex;align-items:center;' +
      'padding:0 16px;border:1px solid;font:14px system-ui,sans-serif;' +
      (dark ? 'background:#232323;color:#fafafa;border-color:#666;' : 'background:#fafafa;color:#232323;border-color:#ccc;') +
      (o.size === 'flexible' ? 'width:100%' : 'width:300px');
    slot.replaceChildren(box);
    setTimeout(() => o.callback('provider-token'), 50);
    return 'w1';
  },
  remove() {},
};`;

export async function stubTurnstile(page: Page) {
  await page.route(
    'https://challenges.cloudflare.com/turnstile/v0/api.js*',
    (route) => route.fulfill({ contentType: 'text/javascript', body: SCRIPT }),
  );
}

export function providerRenders(page: Page): Promise<ProviderRender[]> {
  return page.evaluate(
    () =>
      (window as unknown as { __turnstileRenders?: ProviderRender[] })
        .__turnstileRenders ?? [],
  );
}
