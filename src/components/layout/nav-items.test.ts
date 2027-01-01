/**
 * Suite: estado activo del sidebar (isNavItemActive) y agrupación de NAV_ITEMS.
 * Casos: CP-WEB-UI-101 (UI-WEB-001) y CP-WEB-UI-102 (UI-WEB-003, también en app-sidebar.test.tsx)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: ninguna (funciones puras).
 * Trazabilidad: ui-review/web/REVIEW.md UI-WEB-001 y UI-WEB-003.
 */
import { describe, expect, it } from 'vitest';
import { NAV_GROUP_ORDER, NAV_ITEMS, isNavItemActive } from './nav-items';

describe('isNavItemActive (UI-WEB-001)', () => {
  it('/admin solo está activo en /admin exacto, no en sus subrutas', () => {
    expect(isNavItemActive('/admin', '/admin')).toBe(true);
    expect(isNavItemActive('/admin/users', '/admin')).toBe(false);
    expect(isNavItemActive('/admin/payments/abc', '/admin')).toBe(false);
  });

  it('el resto matchea por prefijo de segmento', () => {
    expect(isNavItemActive('/admin/users', '/admin/users')).toBe(true);
    expect(isNavItemActive('/admin/users/ref-1', '/admin/users')).toBe(true);
    expect(isNavItemActive('/admin/users-x', '/admin/users')).toBe(false);
  });

  it('las raíces "/" y "/pro" también son exactas', () => {
    expect(isNavItemActive('/', '/')).toBe(true);
    expect(isNavItemActive('/solicitar', '/')).toBe(false);
    expect(isNavItemActive('/pro/solicitudes', '/pro')).toBe(false);
  });

  it('en /admin/users solo un item del admin queda activo', () => {
    const active = NAV_ITEMS.filter((item) =>
      isNavItemActive('/admin/users', item.href),
    );
    expect(active.map((item) => item.href)).toEqual(['/admin/users']);
  });
});

describe('NAV_ITEMS agrupados (UI-WEB-003)', () => {
  it('todo item salvo Resumen pertenece a un grupo conocido', () => {
    for (const item of NAV_ITEMS) {
      if (item.href === '/admin') {
        expect(item.group).toBeUndefined();
      } else {
        expect(NAV_GROUP_ORDER).toContain(item.group);
      }
    }
  });
});
