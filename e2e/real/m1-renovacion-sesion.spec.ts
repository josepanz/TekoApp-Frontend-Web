/**
 * Suite: M1 renovación silenciosa del access token contra el backend REAL.
 * Casos: CP-WEB-AUTH-318..320 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: e2e   Prioridad: P0
 * Precondiciones: stack e2e del Backend arriba y sembrado; cliente_a.
 * Trazabilidad: `POST /auth/refresh-token`. El vencimiento (15 min) se simula con un access inválido o
 *   quitando la cookie, que es lo que hace el navegador al cumplirse su Max-Age.
 */
import {
  expect,
  request as pwRequest,
  test,
  type APIResponse,
} from '@playwright/test';
import { loginUi, settle, USERS } from './support';

const setCookies = (res: APIResponse) =>
  res
    .headersArray()
    .filter((h) => h.name.toLowerCase() === 'set-cookie')
    .map((h) => h.value);

/** Refresh token real de una sesión nueva (cookie que emite el BFF al loguear). */
async function refreshTokenOf(baseURL: string): Promise<string> {
  const ctx = await pwRequest.newContext({ baseURL });
  const res = await ctx.post('/api/auth/login', {
    data: {
      email: USERS.cliente_a.email,
      password: USERS.cliente_a.password,
    },
  });
  const cookie = setCookies(res).find((c) => c.startsWith('refreshToken='));
  await ctx.dispose();
  expect(cookie, 'el BFF emite cookie refreshToken').toBeTruthy();
  return cookie!.split(';')[0]!;
}

test.describe('M1 Renovación de sesión', () => {
  test('CP-WEB-AUTH-318 con access inválido y refresh válido el proxy y el ticket responden 200 y renuevan la cookie', async ({
    baseURL,
  }) => {
    const refresh = await refreshTokenOf(String(baseURL));
    for (const path of ['/api/backend/auth/scope', '/api/realtime/ticket']) {
      const ctx = await pwRequest.newContext({
        baseURL,
        extraHTTPHeaders: { cookie: `accessToken=vencido; ${refresh}` },
      });
      const res = await ctx.get(path);
      expect(res.status(), path).toBe(200);
      const access = setCookies(res).find((c) => c.startsWith('accessToken='));
      expect(access, path).toMatch(/HttpOnly/i);
      await ctx.dispose();
    }
  });

  test('CP-WEB-AUTH-319 con un refresh inválido responde 401 y limpia las cookies de sesión', async ({
    baseURL,
  }) => {
    const ctx = await pwRequest.newContext({
      baseURL,
      extraHTTPHeaders: {
        cookie: 'accessToken=vencido; refreshToken=invalido',
      },
    });
    const res = await ctx.get('/api/backend/auth/scope');
    expect(res.status()).toBe(401);
    const cleared = setCookies(res).filter((c) => /Max-Age=0/i.test(c));
    expect(cleared.map((c) => c.split('=')[0]).sort()).toEqual([
      'accessToken',
      'refreshToken',
    ]);
    await ctx.dispose();
  });

  test('CP-WEB-AUTH-320 sin la cookie del access, navegar a una ruta protegida no pide login', async ({
    page,
    context,
  }) => {
    await loginUi(page, 'cliente_a');
    await context.clearCookies({ name: 'accessToken' });

    await page.goto('/perfil');
    await settle(page);

    await expect(page).toHaveURL(/\/perfil/);
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'accessToken')).toBeDefined();
  });
});
