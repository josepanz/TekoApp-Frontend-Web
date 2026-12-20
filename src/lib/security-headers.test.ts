/**
 * Suite: headers de seguridad de la Web
 * Casos: CP-WEB-SEC-331 (ver test/qa/casos/CP-SEC.md)
 * Tipo: unitaria   Prioridad: P2
 * Trazabilidad: W4 opcional; CSP en Report-Only (decision documentada en security-headers.ts).
 */
import { describe, expect, it } from 'vitest';
import { contentSecurityPolicy, securityHeaders } from './security-headers';

describe('securityHeaders', () => {
  it('incluye los headers enforced y la CSP solo en modo Report-Only', () => {
    // Arrange & Act
    const keys = securityHeaders(false).map((h) => h.key);

    // Assert
    expect(keys).toEqual(
      expect.arrayContaining([
        'X-Content-Type-Options',
        'X-Frame-Options',
        'Referrer-Policy',
        'Permissions-Policy',
        'Strict-Transport-Security',
        'Content-Security-Policy-Report-Only',
      ]),
    );
    expect(keys).not.toContain('Content-Security-Policy');
  });

  it('la CSP prohibe ser embebida y permite el WebSocket y el iframe del checkout', () => {
    // Arrange & Act
    const csp = contentSecurityPolicy(false);

    // Assert
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toMatch(/connect-src [^;]*wss:/);
    expect(csp).toMatch(/frame-src [^;]*https:/);
  });

  it('solo en desarrollo habilita unsafe-eval y localhost', () => {
    // Arrange & Act
    const prod = contentSecurityPolicy(false);
    const dev = contentSecurityPolicy(true);

    // Assert
    expect(prod).not.toContain('unsafe-eval');
    expect(prod).not.toContain('localhost');
    expect(dev).toContain("'unsafe-eval'");
    expect(dev).toContain('http://localhost:*');
  });
});
