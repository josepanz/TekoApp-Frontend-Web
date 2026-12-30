/**
 * Suite: validación de `CAPTCHA_FRAME_ORIGIN`.
 * Casos: CP-WEB-CAP-025 (ver test/qa/casos/CP-CAP.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: funciones puras.
 * Trazabilidad: AUTH-1 (CSP del widget de captcha)
 */
import { describe, expect, it } from 'vitest';
import {
  captchaFrameOriginWarnings,
  parseCaptchaFrameOrigin,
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
