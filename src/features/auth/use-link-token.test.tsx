/**
 * Suite: token de los links de correo.
 * Casos: CP-WEB-AUTH-140 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: unitaria   Prioridad: P1
 */
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLinkToken } from './use-link-token';

const { replaceMock, params } = vi.hoisted(() => ({
  replaceMock: vi.fn(),
  params: { current: new URLSearchParams() },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => '/auth/reset-password',
  useSearchParams: () => params.current,
}));

describe('useLinkToken', () => {
  beforeEach(() => replaceMock.mockClear());

  it('lee el token, lo quita de la URL visible y lo conserva en memoria', () => {
    // Arrange
    params.current = new URLSearchParams('token=abc&email=a%40b.com');
    const { result, rerender } = renderHook(() => useLinkToken());

    // Act: la URL ya quedó limpia
    params.current = new URLSearchParams();
    rerender();

    // Assert
    expect(result.current).toBe('abc');
    expect(replaceMock).toHaveBeenCalledTimes(1);
    expect(replaceMock).toHaveBeenCalledWith('/auth/reset-password', {
      scroll: false,
    });
  });

  it('sin token devuelve null y no toca la URL', () => {
    // Arrange
    params.current = new URLSearchParams();

    // Act
    const { result } = renderHook(() => useLinkToken());

    // Assert
    expect(result.current).toBeNull();
    expect(replaceMock).not.toHaveBeenCalled();
  });
});
