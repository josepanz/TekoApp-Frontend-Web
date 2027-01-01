import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';
import { refreshSession } from '@/core/auth/refresh';
import { proxy } from './proxy';

vi.mock('@/core/auth/refresh', async (original) => ({
  ...(await original<typeof import('@/core/auth/refresh')>()),
  refreshSession: vi.fn(),
}));

function makeRequest(pathname: string, { hasSession = false } = {}) {
  const request = new NextRequest(new URL(pathname, 'http://localhost:3000'));
  if (hasSession) {
    request.cookies.set('accessToken', 'fake-token');
  }
  return request;
}

describe('proxy', async () => {
  it('deja pasar /register sin sesión (bug real: faltaba en PUBLIC_PATHS y redirigía a /login)', async () => {
    // Arrange
    const request = makeRequest('/register');

    // Act
    const response = await proxy(request);

    // Assert
    expect(response.headers.get('location')).toBeNull();
  });

  it('arma la CSP con los orígenes de PAYMENT_GATEWAY_ORIGINS', async () => {
    // Arrange
    vi.stubEnv('PAYMENT_GATEWAY_ORIGINS', 'https://checkout.example.test');

    // Act
    const csp = (await proxy(makeRequest('/login'))).headers.get(
      'Content-Security-Policy',
    );

    // Assert
    expect(csp).toMatch(/frame-src [^;]*https:\/\/checkout\.example\.test/);
    expect(csp).toMatch(/form-action [^;]*https:\/\/checkout\.example\.test/);
    vi.unstubAllEnvs();
  });

  it.each([false, true])(
    'deja abrir los links de correo con hasSession=%s',
    async (hasSession) => {
      // Arrange
      const request = makeRequest('/auth/reset-password?token=abc', {
        hasSession,
      });

      // Act
      const response = await proxy(request);

      // Assert
      expect(response.headers.get('location')).toBeNull();
      expect(response.headers.get('Content-Security-Policy')).toBeTruthy();
    },
  );

  it.each([false, true])(
    'CP-WEB-LEG-001 deja abrir /privacidad (sesión: %s)',
    async (hasSession) => {
      const response = await proxy(makeRequest('/privacidad', { hasSession }));

      expect(response.headers.get('location')).toBeNull();
      expect(response.headers.get('Content-Security-Policy')).toBeTruthy();
    },
  );

  it.each([false, true])(
    'CP-WEB-LEG-010 deja abrir /privacidad/ejemplo (sesión: %s)',
    async (hasSession) => {
      const response = await proxy(
        makeRequest('/privacidad/ejemplo', { hasSession }),
      );

      expect(response.headers.get('location')).toBeNull();
    },
  );

  it('deja pasar /login sin sesión', async () => {
    // Arrange
    const request = makeRequest('/login');

    // Act
    const response = await proxy(request);

    // Assert
    expect(response.headers.get('location')).toBeNull();
  });

  it('redirige a /login?from=<ruta> cuando una ruta protegida no tiene sesión', async () => {
    // Arrange
    const request = makeRequest('/perfil');

    // Act
    const response = await proxy(request);

    // Assert
    const location = response.headers.get('location');
    expect(location).not.toBeNull();
    expect(new URL(location!).pathname).toBe('/login');
    expect(new URL(location!).searchParams.get('from')).toBe('/perfil');
  });

  it('redirige al home si ya hay sesión y se visita una ruta pública (/register o /login)', async () => {
    // Arrange
    const request = makeRequest('/register', { hasSession: true });

    // Act
    const response = await proxy(request);

    // Assert
    const location = response.headers.get('location');
    expect(location).not.toBeNull();
    expect(new URL(location!).pathname).toBe('/');
  });
});

describe('proxy: Content-Security-Policy', () => {
  it('responde con CSP en modo bloqueo (no Report-Only) en rutas públicas y protegidas', async () => {
    // Arrange & Act
    const publicResponse = await proxy(makeRequest('/login'));
    const privateResponse = await proxy(
      makeRequest('/perfil', { hasSession: true }),
    );
    const redirect = await proxy(makeRequest('/perfil'));

    // Assert
    for (const response of [publicResponse, privateResponse, redirect]) {
      expect(response.headers.get('Content-Security-Policy')).toContain(
        "frame-ancestors 'none'",
      );
      expect(
        response.headers.get('Content-Security-Policy-Report-Only'),
      ).toBeNull();
    }
  });
});

describe('proxy: captcha', () => {
  it('CP-WEB-CAP-024 agrega CAPTCHA_FRAME_ORIGIN a frame-src sin llamar al backend', async () => {
    // Arrange
    vi.stubEnv('CAPTCHA_FRAME_ORIGIN', 'https://captcha.example.test');
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    // Act
    const csp = (await proxy(makeRequest('/login'))).headers.get(
      'Content-Security-Policy',
    );

    // Assert
    expect(csp).toMatch(/frame-src [^;]*https:\/\/captcha\.example\.test/);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
    vi.unstubAllEnvs();
  });

  it('CP-WEB-CAP-054 agrega CAPTCHA_PROVIDER_ORIGINS a script-src y frame-src', async () => {
    // Arrange
    vi.stubEnv('CAPTCHA_FRAME_ORIGIN', 'https://captcha.example.test');
    vi.stubEnv('CAPTCHA_PROVIDER_ORIGINS', 'https://provider.example.test');

    // Act
    const csp = (await proxy(makeRequest('/login'))).headers.get(
      'Content-Security-Policy',
    );

    // Assert
    expect(csp).toMatch(/script-src [^;]*https:\/\/provider\.example\.test/);
    expect(csp).toMatch(/frame-src [^;]*https:\/\/provider\.example\.test/);
    vi.unstubAllEnvs();
  });
});

describe('proxy: renovación del access token al navegar', () => {
  const NEW_COOKIE = 'accessToken=nuevo; Path=/; HttpOnly';

  function withRefresh(path: string) {
    const request = makeRequest(path);
    request.cookies.set('refreshToken', 'rt');
    return request;
  }

  it('CP-WEB-AUTH-315: con el access vencido renueva y deja entrar a la ruta protegida', async () => {
    // Arrange
    vi.mocked(refreshSession).mockResolvedValue({
      kind: 'ok',
      accessToken: 'nuevo',
      setCookies: [NEW_COOKIE],
    });

    // Act
    const response = await proxy(withRefresh('/perfil'));

    // Assert
    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.getSetCookie()).toContain(NEW_COOKIE);
    expect(response.headers.get('x-middleware-request-cookie')).toContain(
      'accessToken=nuevo',
    );
  });

  it('CP-WEB-AUTH-316: si el refresh ya no vale, limpia las cookies y redirige a /login', async () => {
    // Arrange
    vi.mocked(refreshSession).mockResolvedValue({
      kind: 'expired',
      setCookies: ['refreshToken=; Max-Age=0; Path=/'],
    });

    // Act
    const response = await proxy(withRefresh('/perfil'));

    // Assert
    expect(new URL(response.headers.get('location')!).pathname).toBe('/login');
    expect(response.headers.getSetCookie()).toContain(
      'refreshToken=; Max-Age=0; Path=/',
    );
  });

  it('CP-WEB-AUTH-346: propaga las cookies rotadas en la redirección aunque la renovación no dé access', async () => {
    // Arrange
    vi.mocked(refreshSession).mockResolvedValue({
      kind: 'unavailable',
      setCookies: ['refreshToken=rotado; Path=/'],
    });

    // Act
    const response = await proxy(withRefresh('/perfil'));

    // Assert
    expect(response.headers.get('location')).toContain('/login');
    expect(response.headers.getSetCookie()).toContain(
      'refreshToken=rotado; Path=/',
    );
  });
});

describe('proxy: regreso a /login con sesión rechazada', () => {
  it('CP-WEB-AUTH-324: /login?from=... no rebota al home aunque quede la cookie del access', async () => {
    // Arrange
    const request = makeRequest('/login?from=%2Fperfil', { hasSession: true });

    // Act
    const response = await proxy(request);

    // Assert
    expect(response.headers.get('location')).toBeNull();
  });
});
