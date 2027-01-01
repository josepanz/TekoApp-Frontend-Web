/**
 * Suite: `QueryProvider` - 429 muestra toast con `retryAfter`; 403 de un query se propaga al
 * error boundary (`throwOnError`) y otros errores no.
 * Casos: CP-WEB-AUTH-012..013 y 322..323 (ver test/qa/casos/CP-AUTH.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: `sonner` mockeado; sin backend.
 */
import { useMutation, useQuery } from '@tanstack/react-query';
import { render, screen, waitFor } from '@/test/render';
import { Component, type ReactNode } from 'react';
import { useEffect } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/core/api-client/errors';
import { QueryProvider } from './query-provider';

const { toastError } = vi.hoisted(() => ({ toastError: vi.fn() }));
vi.mock('sonner', () => ({ toast: { error: toastError } }));

class Boundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error ? (
      <p>boundary:{(this.state.error as ApiError).status}</p>
    ) : (
      this.props.children
    );
  }
}

function Probe({
  status,
  retryAfter,
}: {
  status: number;
  retryAfter?: number;
}) {
  useQuery({
    queryKey: ['probe', status],
    retry: false,
    queryFn: () => {
      throw new ApiError(
        status,
        'x',
        null,
        undefined,
        undefined,
        [],
        retryAfter,
      );
    },
  });
  return <p>probe</p>;
}

function FailingMutation() {
  const { mutate, isError } = useMutation({
    mutationFn: () => Promise.reject(new ApiError(401, 'x', null)),
  });
  useEffect(() => mutate(), [mutate]);
  return <p>{isError ? 'mutacion fallida' : 'mutando'}</p>;
}

function visit(pathname: string) {
  const assign = vi.fn();
  vi.stubGlobal('location', { pathname, assign });
  return assign;
}

describe('QueryProvider', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('CP-WEB-AUTH-322: ante 401 redirige a /login con la ruta actual, una sola vez', async () => {
    // Arrange
    const assign = visit('/mis-servicios/abc');

    // Act
    render(
      <QueryProvider>
        <Probe status={401} />
        <FailingMutation />
      </QueryProvider>,
    );
    await screen.findByText('mutacion fallida');

    // Assert
    await waitFor(() => expect(assign).toHaveBeenCalled());
    expect(assign.mock.calls).toEqual([['/login?from=%2Fmis-servicios%2Fabc']]);
  });

  it.each(['/login', '/register', '/auth/verify-email'])(
    'CP-WEB-AUTH-323: en la página pública %s un 401 no redirige',
    async (pathname) => {
      // Arrange
      const assign = visit(pathname);

      // Act
      render(
        <QueryProvider>
          <FailingMutation />
        </QueryProvider>,
      );
      await screen.findByText('mutacion fallida');

      // Assert
      expect(assign).not.toHaveBeenCalled();
    },
  );

  it('CP-WEB-AUTH-331: un 403 no se trata como sesión vencida (no redirige a /login)', async () => {
    // Arrange
    const assign = visit('/admin/refund-requests');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    // Act
    render(
      <QueryProvider>
        <Boundary>
          <Probe status={403} />
        </Boundary>
      </QueryProvider>,
    );
    await screen.findByText('boundary:403');

    // Assert
    expect(assign).not.toHaveBeenCalled();
  });

  it('CP-WEB-AUTH-012: 429 -> toast con los segundos de retryAfter', async () => {
    render(
      <QueryProvider>
        <Probe status={429} retryAfter={42} />
      </QueryProvider>,
    );
    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(toastError.mock.calls[0][0]).toContain('42');
  });

  it('CP-WEB-AUTH-013: 403 se propaga al boundary; 500 no', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { unmount } = render(
      <QueryProvider>
        <Boundary>
          <Probe status={403} />
        </Boundary>
      </QueryProvider>,
    );
    expect(await screen.findByText('boundary:403')).toBeInTheDocument();
    unmount();

    render(
      <QueryProvider>
        <Boundary>
          <Probe status={500} />
        </Boundary>
      </QueryProvider>,
    );
    expect(await screen.findByText('probe')).toBeInTheDocument();
  });
});
