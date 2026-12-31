/**
 * Suite: validación de `CAPTCHA_FRAME_ORIGIN`.
 * Casos: CP-WEB-CAP-025 y 053 (ver test/qa/casos/CP-CAP.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: funciones puras.
 * Trazabilidad: AUTH-1 (CSP del widget de captcha)
 */
import { describe, expect, it } from 'vitest';
import {
  captchaFrameOriginWarnings,
  captchaProviderOriginWarnings,
  parseCaptchaFrameOrigin,
  parseCaptchaProviderOrigins,
} from './captcha-frame-origin';

describe('CAPTCHA_FRAME_ORIGIN', () => {
  it.each([
    ['https://guardian.example.test', 'https://guardian.example.test'],
    [' https://guardian.example.test/ ', 'https://guardian.example.test'],
    ['http://localhost:4000', 'http://localhost:4000'],
    ['http://127.0.0.1:4000', 'http://127.0.0.1:4000'],
  ])('CP-WEB-CAP-025 acepta %s', (raw, origin) => {
    expect(parseCaptchaFrameOrigin(raw)).toBe(origin);
    expect(captchaFrameOriginWarnings(raw)).toEqual([]);
  });

  it.each([
    'http://guardian.example.test',
    'https://*.example.test',
    'https://guardian.example.test/captcha',
    'https://user:pass@guardian.example.test',
    'https://a.test https://b.test',
    'guardian.example.test',
    'javascript:alert(1)',
  ])('CP-WEB-CAP-025 rechaza %s y avisa', (raw) => {
    expect(parseCaptchaFrameOrigin(raw)).toBeNull();
    expect(captchaFrameOriginWarnings(raw)).toHaveLength(1);
  });

  it.each([undefined, '', '  '])('CP-WEB-CAP-025 vacío: nada', (raw) => {
    expect(parseCaptchaFrameOrigin(raw)).toBeNull();
    expect(captchaFrameOriginWarnings(raw)).toEqual([]);
  });
});

describe('CAPTCHA_PROVIDER_ORIGINS', () => {
  it.each([undefined, '', '  '])(
    'CP-WEB-CAP-053 vacío (%j): solo Turnstile',
    (raw) => {
      expect(parseCaptchaProviderOrigins(raw)).toEqual([
        'https://challenges.cloudflare.com',
      ]);
      expect(captchaProviderOriginWarnings(raw)).toEqual([]);
    },
  );

  it('CP-WEB-CAP-053 acepta una lista separada por comas o espacios', () => {
    expect(
      parseCaptchaProviderOrigins(
        'https://www.google.com/, https://www.gstatic.com',
      ),
    ).toEqual(['https://www.google.com', 'https://www.gstatic.com']);
  });

  it('CP-WEB-CAP-053 descarta lo inválido y avisa; nunca vuelve al valor por defecto', () => {
    const raw = 'https://*.hcaptcha.com http://evil.test';

    expect(parseCaptchaProviderOrigins(raw)).toEqual([]);
    expect(captchaProviderOriginWarnings(raw)).toHaveLength(2);
  });
});
