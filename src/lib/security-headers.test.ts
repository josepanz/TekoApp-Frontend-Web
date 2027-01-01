/**
 * Suite: headers de seguridad de la Web
 * Casos: CP-WEB-SEC-331 (ver test/qa/casos/CP-SEC.md)
 * Tipo: unitaria   Prioridad: P2
 * Trazabilidad: A.6 (CSP en modo bloqueo; se arma por request en proxy.ts con los origenes de runtime).
 */
import { describe, expect, it } from 'vitest';
import {
  contentSecurityPolicy,
  linkPageHeaders,
  securityHeaders,
} from './security-headers';

describe('securityHeaders', () => {
  it('incluye los headers estaticos enforced y ya no lleva la CSP (la arma el proxy)', () => {
    // Arrange & Act
    const keys = securityHeaders().map((h) => h.key);

    // Assert
    expect(keys).toEqual(
      expect.arrayContaining([
        'X-Content-Type-Options',
        'X-Frame-Options',
        'Referrer-Policy',
        'Permissions-Policy',
        'Strict-Transport-Security',
      ]),
    );
    expect(keys).not.toContain('Content-Security-Policy');
    expect(keys).not.toContain('Content-Security-Policy-Report-Only');
  });
});

describe('linkPageHeaders', () => {
  it('las páginas de links de correo no envían Referer', () => {
    expect(linkPageHeaders()).toEqual([
      { key: 'Referrer-Policy', value: 'no-referrer' },
    ]);
  });
});

describe('contentSecurityPolicy', () => {
  const backendOrigin = 'http://localhost:3100';

  it('prohibe ser embebida y bloquea objetos y base-uri ajenos', () => {
    // Arrange & Act
    const csp = contentSecurityPolicy({ isDev: false, backendOrigin });

    // Assert
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
  });

  it('connect-src permite el WebSocket del backend (ws/wss segun el protocolo) y no un ws: abierto', () => {
    // Arrange & Act
    const dev = contentSecurityPolicy({ isDev: false, backendOrigin });
    const prod = contentSecurityPolicy({
      isDev: false,
      backendOrigin: 'https://api.tekoapp.com.py',
    });

    // Assert
    expect(dev).toMatch(
      /connect-src [^;]*http:\/\/localhost:3100[^;]*ws:\/\/localhost:3100/,
    );
    expect(prod).toMatch(
      /connect-src [^;]*https:\/\/api\.tekoapp\.com\.py[^;]*wss:\/\/api\.tekoapp\.com\.py/,
    );
    expect(prod).not.toMatch(/connect-src [^;]*(?:^|\s)wss?:(?:\s|;|$)/);
  });

  it('el iframe y el form POST del checkout se limitan a los orígenes configurados y al backend', () => {
    // Arrange & Act
    const csp = contentSecurityPolicy({
      isDev: false,
      backendOrigin,
      gatewayOrigins:
        'https://checkout.example.test,http://pasarela.test:8080,basura',
    });

    // Assert
    const expected =
      "'self' https://checkout.example.test http://pasarela.test:8080 http://localhost:3100";
    expect(csp.split('; ')).toEqual(
      expect.arrayContaining([
        `frame-src ${expected}`,
        `form-action ${expected}`,
      ]),
    );
  });

  it("sin pasarela ni backend configurados, iframe y form POST quedan en 'self'", () => {
    // Arrange & Act
    const directives = contentSecurityPolicy({ isDev: false }).split('; ');

    // Assert
    expect(directives).toEqual(
      expect.arrayContaining(["frame-src 'self'", "form-action 'self'"]),
    );
  });

  it('CP-WEB-CAP-023 el origen del captcha entra solo en frame-src', () => {
    // Arrange & Act
    const directives = contentSecurityPolicy({
      isDev: false,
      captchaOrigin: 'https://guardian.example.test/',
    }).split('; ');

    // Assert
    expect(directives).toContain(
      "frame-src 'self' https://guardian.example.test https://challenges.cloudflare.com",
    );
    expect(
      directives.filter((d) =>
        d
          .split(' ')
          .some((source) => source === 'https://guardian.example.test'),
      ),
    ).toHaveLength(1);
  });

  it('CP-WEB-CAP-050 con captcha, el proveedor por defecto entra en script-src y frame-src', () => {
    // Arrange & Act
    const directives = contentSecurityPolicy({
      isDev: false,
      captchaOrigin: 'https://guardian.example.test',
    }).split('; ');

    // Assert
    expect(directives).toContain(
      "frame-src 'self' https://guardian.example.test https://challenges.cloudflare.com",
    );
    expect(directives).toContain(
      "script-src 'self' 'unsafe-inline' https://maps.googleapis.com https://challenges.cloudflare.com",
    );
    expect(
      directives.filter((d) =>
        d
          .split(' ')
          .some((source) => source === 'https://challenges.cloudflare.com'),
      ),
    ).toHaveLength(2);
  });

  it.each([undefined, '', 'http://guardian.example.test'])(
    'CP-WEB-CAP-051 sin captcha (origen %j) no se abre ningún proveedor',
    (captchaOrigin) => {
      // Arrange & Act
      const csp = contentSecurityPolicy({
        isDev: false,
        captchaOrigin,
        captchaProviderOrigins: 'https://challenges.cloudflare.com',
      });

      // Assert
      expect(csp.split(/[ ;]+/)).not.toContain(
        'https://challenges.cloudflare.com',
      );
    },
  );

  it('CP-WEB-CAP-052 CAPTCHA_PROVIDER_ORIGINS reemplaza al valor por defecto', () => {
    // Arrange & Act
    const directives = contentSecurityPolicy({
      isDev: false,
      captchaOrigin: 'https://guardian.example.test',
      captchaProviderOrigins:
        'https://www.google.com, https://www.gstatic.com basura https://*.example.test',
    }).split('; ');

    // Assert
    const scripts = directives.find((d) => d.startsWith('script-src '));
    expect(scripts).toBe(
      "script-src 'self' 'unsafe-inline' https://maps.googleapis.com https://www.google.com https://www.gstatic.com",
    );
    expect(directives).toContain(
      "frame-src 'self' https://guardian.example.test https://www.google.com https://www.gstatic.com",
    );
  });

  it('permite Google Maps (script, conexion, estilos/fuentes y workers blob)', () => {
    // Arrange & Act
    const csp = contentSecurityPolicy({ isDev: false, backendOrigin });

    // Assert
    expect(csp).toMatch(/script-src [^;]*https:\/\/maps\.googleapis\.com/);
    expect(csp).toMatch(/connect-src [^;]*https:\/\/maps\.googleapis\.com/);
    expect(csp).toMatch(/font-src [^;]*https:\/\/fonts\.gstatic\.com/);
    expect(csp).toMatch(/worker-src [^;]*blob:/);
  });

  it('sin origen de backend configurado no abre nada extra', () => {
    // Arrange & Act
    const csp = contentSecurityPolicy({ isDev: false });

    // Assert
    expect(csp).not.toContain('localhost');
    expect(csp).not.toContain('ws:');
  });

  it('img-src admite orígenes extra válidos (MinIO local) e ignora los inválidos', () => {
    // Arrange & Act
    const csp = contentSecurityPolicy({
      isDev: false,
      extraImgSrc: 'http://localhost:59000 basura javascript:alert(1)',
    });

    // Assert
    expect(csp).toMatch(/img-src [^;]*http:\/\/localhost:59000/);
    expect(csp).not.toContain('basura');
    expect(csp).not.toContain('javascript:');
  });

  it('solo en desarrollo habilita unsafe-eval y localhost', () => {
    // Arrange & Act
    const prod = contentSecurityPolicy({ isDev: false });
    const dev = contentSecurityPolicy({ isDev: true });

    // Assert
    expect(prod).not.toContain('unsafe-eval');
    expect(prod).not.toContain('localhost');
    expect(dev).toContain("'unsafe-eval'");
    expect(dev).toContain('http://localhost:*');
  });
});
