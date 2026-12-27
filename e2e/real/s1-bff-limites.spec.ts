/**
 * Suite: límites del BFF y de la CSP del checkout.
 * Casos: CP-WEB-SEC-334, CP-WEB-SEC-335 (ver test/qa/casos/CP-SEC.md)
 * Tipo: e2e negativa   Prioridad: P1
 * Precondiciones: stack e2e del Backend arriba y sembrado.
 */
import { expect, test } from '@playwright/test';

test('CP-WEB-SEC-334 el proxy responde 400 a un segmento con separador codificado', async ({
  request,
}) => {
  for (const path of ['users/a%2Fb', 'users/a%5Cb', 'users/%252e%252e']) {
    const response = await request.get(`/api/backend/${path}`);

    expect(response.status(), path).toBe(400);
  }
});

test('CP-WEB-SEC-335 la CSP no abre el iframe ni el form POST a cualquier https', async ({
  request,
}) => {
  const response = await request.get('/login');
  const directives = (
    response.headers()['content-security-policy'] ?? ''
  ).split('; ');

  for (const name of ['frame-src', 'form-action']) {
    const directive = directives.find((d) => d.startsWith(`${name} `));
    expect(directive, name).toBeDefined();
    expect(directive?.split(' '), name).not.toContain('https:');
  }
});
