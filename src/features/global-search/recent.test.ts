import { beforeEach, describe, expect, it } from 'vitest';
import { addRecent, MAX_RECENT, readRecent, recentKey } from './recent';

beforeEach(() => localStorage.clear());

describe('recientes de la paleta', () => {
  it('guarda la más nueva primero, sin duplicados y con tope', () => {
    for (let i = 0; i < MAX_RECENT + 3; i++) addRecent('u1', `screen:${i}`);
    addRecent('u1', 'screen:5');

    const recent = readRecent('u1');

    expect(recent).toHaveLength(MAX_RECENT);
    expect(recent[0]).toBe('screen:5');
    expect(new Set(recent).size).toBe(MAX_RECENT);
  });

  it('separa los recientes por usuario', () => {
    addRecent('u1', 'action:theme');

    expect(readRecent('u2')).toEqual([]);
  });

  it('descarta contenido corrupto', () => {
    localStorage.setItem(recentKey('u1'), '{no es json');
    expect(readRecent('u1')).toEqual([]);

    localStorage.setItem(recentKey('u1'), '{"a":1}');
    expect(readRecent('u1')).toEqual([]);
  });
});
