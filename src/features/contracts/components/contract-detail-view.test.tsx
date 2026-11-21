/**
 * Suite: Ver contrato, firmar en orden y descargar PDF (W3b-3).
 * Casos: CP-WEB-CTR-201..206 (ver test/qa/casos/CP-CTR.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: msw con GET/POST de /contracts/:id y GET /contracts/:id/pdf.
 * Trazabilidad: plan maestro §8a pantalla 3; firma secuencial cliente -> profesional.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { render, screen, waitFor, within } from '@/test/render';
import { ContractDetailView } from './contract-detail-view';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const URL_CONTRACT = '/api/backend/contracts/ctr-1';

const base = {
  referenceId: 'ctr-1',
  contentSnapshot: {
    service: {
      title: 'Arreglar canilla',
      description: 'Pierde agua',
      categoryName: 'Plomería',
    },
    budgetOption: { label: 'Premium', totalPrice: 270000, estimatedHours: 3 },
    lineItems: [
      {
        itemType: 'MATERIAL',
        description: 'Caño',
        quantity: 4,
        unitPrice: 30000,
        subtotal: 120000,
      },
      {
        itemType: 'LABOR',
        description: 'Mano de obra',
        quantity: 1,
        unitPrice: 150000,
        subtotal: 150000,
      },
    ],
  },
  pdfAvailable: false,
};

const contract = (over: Record<string, unknown>) => ({ ...base, ...over });

function renderView() {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ContractDetailView id="ctr-1" backHref="/mis-contratos" />
    </QueryClientProvider>,
  );
}

describe('ContractDetailView', () => {
  it('cliente en su turno: paso actual claro, contenido en PYG y formulario de firma', async () => {
    server.use(
      http.get(URL_CONTRACT, () =>
        HttpResponse.json(
          contract({
            status: 'PENDING_CLIENT_SIGNATURE',
            viewerRole: 'CLIENT',
          }),
        ),
      ),
    );
    renderView();

    expect(await screen.findByText('Arreglar canilla')).toBeInTheDocument();
    expect(screen.getByTestId('step-client')).toHaveAttribute(
      'data-state',
      'current',
    );
    expect(screen.getByTestId('step-client')).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByTestId('step-professional')).toHaveAttribute(
      'data-state',
      'waiting',
    );
    expect(screen.getByText(/Gs\.?\s?270\.000/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Firmar contrato' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Descargar PDF' }),
    ).toBeDisabled();
  });

  it('el profesional fuera de turno no ve el formulario y se le explica la espera', async () => {
    server.use(
      http.get(URL_CONTRACT, () =>
        HttpResponse.json(
          contract({
            status: 'PENDING_CLIENT_SIGNATURE',
            viewerRole: 'PROFESSIONAL',
          }),
        ),
      ),
    );
    renderView();

    expect(
      await screen.findByText(/Esperando: Firma del cliente/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Firmar contrato' }),
    ).not.toBeInTheDocument();
  });

  it('valida nombre y aceptación antes de firmar y envía fullName + accepted', async () => {
    const user = userEvent.setup();
    let body: unknown;
    let signed = false;
    const after = contract({
      status: 'PENDING_PROFESSIONAL_SIGNATURE',
      viewerRole: 'CLIENT',
      clientSignedAt: '2026-11-20T15:00:00.000Z',
    });
    server.use(
      http.get(URL_CONTRACT, () =>
        HttpResponse.json(
          signed
            ? after
            : contract({
                status: 'PENDING_CLIENT_SIGNATURE',
                viewerRole: 'CLIENT',
              }),
        ),
      ),
      http.post(`${URL_CONTRACT}/sign`, async ({ request }) => {
        body = await request.json();
        signed = true;
        return HttpResponse.json(
          contract({
            status: 'PENDING_PROFESSIONAL_SIGNATURE',
            viewerRole: 'CLIENT',
            clientSignedAt: '2026-11-20T15:00:00.000Z',
          }),
        );
      }),
    );
    renderView();

    await user.click(
      await screen.findByRole('button', { name: 'Firmar contrato' }),
    );
    expect(
      await screen.findByText('Ingresá tu nombre completo'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Tenés que aceptar para firmar'),
    ).toBeInTheDocument();
    expect(body).toBeUndefined();

    await user.type(screen.getByLabelText('Nombre completo'), 'Cliente A');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Firmar contrato' }));

    await waitFor(() =>
      expect(body).toEqual({ fullName: 'Cliente A', accepted: true }),
    );
    // Tras firmar pasa al profesional: ya no se ofrece el formulario.
    await waitFor(() =>
      expect(screen.getByTestId('step-client')).toHaveAttribute(
        'data-state',
        'done',
      ),
    );
    expect(
      screen.queryByRole('button', { name: 'Firmar contrato' }),
    ).not.toBeInTheDocument();
  });

  it('firmado: ambos pasos hechos y el PDF se descarga con la URL prefirmada', async () => {
    const user = userEvent.setup();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    server.use(
      http.get(URL_CONTRACT, () =>
        HttpResponse.json(
          contract({
            status: 'SIGNED',
            viewerRole: 'CLIENT',
            clientSignedAt: '2026-11-20T15:00:00.000Z',
            professionalSignedAt: '2026-11-20T16:00:00.000Z',
            pdfAvailable: true,
          }),
        ),
      ),
      http.get(`${URL_CONTRACT}/pdf`, () =>
        HttpResponse.json({ url: 'http://minio.local/contrato.pdf' }),
      ),
    );
    renderView();

    expect(
      await screen.findByText('El contrato está firmado por ambas partes.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('step-client')).toHaveAttribute(
      'data-state',
      'done',
    );
    expect(screen.getByTestId('step-professional')).toHaveAttribute(
      'data-state',
      'done',
    );
    await user.click(screen.getByRole('button', { name: 'Descargar PDF' }));
    await waitFor(() => expect(click).toHaveBeenCalled());
    click.mockRestore();
  });

  it('un tercero (403) ve el mensaje de acceso denegado sin datos del contrato', async () => {
    server.use(
      http.get(URL_CONTRACT, () =>
        HttpResponse.json(
          {
            success: false,
            error: {
              code: 403,
              message: 'No sos parte de este contrato',
              error: 'Forbidden',
              timestamp: '',
              path: '',
            },
          },
          { status: 403 },
        ),
      ),
    );
    renderView();

    const alert = await screen.findByRole('alert');
    expect(
      within(alert).getByText('No tenés acceso a este contrato o no existe.'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Arreglar canilla')).not.toBeInTheDocument();
  });

  it('un error de red muestra el estado de error con reintento', async () => {
    server.use(
      http.get(URL_CONTRACT, () =>
        HttpResponse.json({ message: 'x' }, { status: 500 }),
      ),
    );
    renderView();

    expect(
      await screen.findByText('No se pudo cargar el contrato.', undefined, {
        timeout: 4000,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reintentar' }),
    ).toBeInTheDocument();
  });
});
