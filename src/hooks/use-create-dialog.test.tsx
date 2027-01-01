/**
 * Suite: parámetros de URL como estado y diálogos de alta con `?create=1`.
 * Casos: CP-WEB-PAL-011 (ver test/qa/casos/CP-PAL.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: doble de next/navigation con URL en memoria.
 */
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { currentUrl, routerReplace, setUrl } from '@/test/navigation';
import { useCreateDialog } from './use-create-dialog';

vi.mock('next/navigation', () => import('@/test/navigation'));

beforeEach(() => {
  setUrl('/admin/promotions');
  routerReplace.mockClear();
});

describe('useCreateDialog', () => {
  it('abre con ?create=1 y al cerrar quita solo ese parámetro, sin sumar historial', () => {
    setUrl('/admin/promotions?tab=a&create=1');
    const { result } = renderHook(() => useCreateDialog());
    expect(result.current.open).toBe(true);

    act(() => result.current.onOpenChange(false));

    expect(result.current.open).toBe(false);
    expect(currentUrl()).toBe('/admin/promotions?tab=a');
    expect(routerReplace).toHaveBeenCalledWith('/admin/promotions?tab=a', {
      scroll: false,
    });
  });

  it.each(['/admin/promotions', '/admin/promotions?create=si'])(
    'queda cerrado en %s',
    (url) => {
      setUrl(url);
      const { result } = renderHook(() => useCreateDialog());
      expect(result.current.open).toBe(false);
    },
  );

  it('abierto desde su botón no toca la URL', () => {
    const { result } = renderHook(() => useCreateDialog());

    act(() => result.current.onOpenChange(true));
    expect(result.current.open).toBe(true);
    act(() => result.current.onOpenChange(false));

    expect(result.current.open).toBe(false);
    expect(routerReplace).not.toHaveBeenCalled();
  });

  it('abre si create=1 llega estando ya en la pantalla, también por segunda vez', () => {
    const { result } = renderHook(() => useCreateDialog());

    act(() => setUrl('/admin/promotions?create=1'));
    expect(result.current.open).toBe(true);
    act(() => result.current.onOpenChange(false));
    expect(currentUrl()).toBe('/admin/promotions');
    act(() => setUrl('/admin/promotions?create=1'));

    expect(result.current.open).toBe(true);
  });
});
