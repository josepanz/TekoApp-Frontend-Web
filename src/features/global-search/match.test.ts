import { describe, expect, it } from 'vitest';
import { filterEntries, normalize, scoreEntry } from './match';

describe('matcher de la paleta', () => {
  it('ignora acentos y mayúsculas', () => {
    expect(normalize('  Categorías ')).toBe('categorias');
    expect(scoreEntry({ label: 'Auditoría' }, 'AUDITORIA')).toBe(0);
  });

  it('encuentra por sinónimo y exige que aparezcan todas las palabras', () => {
    const entry = { label: 'Categorías', keywords: ['rubros de servicio'] };

    expect(scoreEntry(entry, 'servicio')).toBeDefined();
    expect(scoreEntry(entry, 'categorias servicio')).toBeDefined();
    expect(scoreEntry(entry, 'categorias pagos')).toBeUndefined();
  });

  it('ordena las coincidencias del nombre antes que las de sinónimos', () => {
    const entries = [
      { label: 'Categorías', keywords: ['servicio'] },
      { label: 'Mis servicios' },
      { label: 'Servicios' },
    ];

    expect(filterEntries(entries, 'servicio').map((e) => e.label)).toEqual([
      'Servicios',
      'Mis servicios',
      'Categorías',
    ]);
  });

  it('con la consulta vacía devuelve todo en el orden original', () => {
    const entries = [{ label: 'B' }, { label: 'A' }];

    expect(filterEntries(entries, ' ')).toEqual(entries);
  });
});
