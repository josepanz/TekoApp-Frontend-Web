/**
 * Suite: conversión de tokens (oklch → hex, rem → px) y los valores de marca derivados.
 * Casos: CP-WEB-CAP-060..062 (ver test/qa/casos/CP-CAP.md)
 * Tipo: unitaria   Prioridad: P2
 * Precondiciones: ninguna (funciones puras sobre tokens.json).
 * Trazabilidad: AUTH-1, widget 1.16 (color y radio de marca)
 */
import { describe, expect, it } from 'vitest';
import { BRAND_PRIMARY_HEX, BRAND_RADIUS_PX } from './brand';
import { oklchToHex, remToPx } from './color';

const channels = (hex: string) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

describe('oklchToHex', () => {
  it('CP-WEB-CAP-060 convierte el verde de marca a #28A745 (±1 por canal)', () => {
    // Arrange
    const expected = channels('#28A745');

    // Act
    const result = channels(oklchToHex('oklch(0.640 0.175 146.7)'));

    // Assert
    result.forEach((channel, i) =>
      expect(Math.abs(channel - expected[i]!)).toBeLessThanOrEqual(1),
    );
  });

  it.each([
    ['oklch(0 0 0)', '#000000'],
    ['oklch(1 0 0)', '#FFFFFF'],
    ['oklch(0.7 0.4 150)', /^#00[0-9A-F]{4}$/],
  ])('CP-WEB-CAP-061 %s respeta el rango sRGB', (value, expected) => {
    // Act
    const result = oklchToHex(value);

    // Assert
    expect(result).toMatch(expected);
  });

  it('CP-WEB-CAP-061 rechaza un valor que no es oklch', () => {
    // Act & Assert
    expect(() => oklchToHex('#28A745')).toThrow('oklch');
  });
});

describe('remToPx', () => {
  it.each([
    ['0.625rem', 10],
    ['3rem', 24],
    ['0rem', 0],
  ])('CP-WEB-CAP-062 %s son %i px dentro de 0..24', (value, expected) => {
    // Act & Assert
    expect(remToPx(value, 0, 24)).toBe(expected);
  });

  it('CP-WEB-CAP-062 rechaza una dimensión que no es rem', () => {
    // Act & Assert
    expect(() => remToPx('10px', 0, 24)).toThrow('rem');
  });
});

describe('marca para terceros', () => {
  it('CP-WEB-CAP-062 expone el color y el radio en el formato del widget', () => {
    // Act & Assert
    expect(BRAND_PRIMARY_HEX).toMatch(/^#[0-9A-F]{6}$/);
    expect(BRAND_RADIUS_PX).toBe(10);
  });
});
