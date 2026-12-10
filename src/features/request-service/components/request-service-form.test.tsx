import { QueryClientProvider } from '@tanstack/react-query';
/**
 * Ampliado (UI-WEB-005): ubicación sin latitud/longitud manual, "Usar mi ubicación" y CTA primario.
 * Casos: CP-WEB-UI-020..022. Tipo: unitaria   Prioridad: P1
 */
import { render, screen } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { clientModeHandlers } from '@/test/msw/handlers/client-mode';
import { buildService } from '@/test/msw/handlers/services';
import { RequestServiceForm } from './request-service-form';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

// Leaflet necesita layout real del DOM (getBoundingClientRect con dimensiones reales) que jsdom
// no provee — mismo motivo que el mock de Google Maps en features/locations. Se prueba el wiring
// del form (lat/lng viajan con sus valores por defecto), no la interacción con el mapa en sí.
vi.mock('./location-picker-map', () => ({
  LocationPickerMap: () => <div data-testid="location-picker-map" />,
}));

function renderForm() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <RequestServiceForm />
    </QueryClientProvider>,
  );
}

describe('RequestServiceForm', () => {
  beforeEach(() => {
    mockPush.mockClear();
    server.use(...clientModeHandlers);
  });

  it('carga categorías y tipos de servicio y envía la solicitud', async () => {
    // Arrange
    const user = userEvent.setup();
    renderForm();
    await screen.findByLabelText('Título');

    // Act
    await user.type(screen.getByLabelText('Título'), 'Arreglar canilla');
    await user.type(
      screen.getByLabelText('Descripción'),
      'Se rompió la canilla de la cocina',
    );
    await user.click(screen.getByLabelText('Categoría'));
    await user.click(await screen.findByRole('option', { name: 'Plomería' }));
    await user.click(screen.getByLabelText('Tipo de servicio'));
    await user.click(
      await screen.findByRole('option', { name: 'Instalación' }),
    );
    await user.type(screen.getByLabelText('Dirección'), 'Av. España 1234');
    await user.click(
      screen.getByRole('button', { name: 'Solicitar profesional' }),
    );

    // Assert
    await vi.waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith('/mis-servicios'),
    );
  });

  it('no pide latitud ni longitud: la ubicación se elige en el mapa o con "Usar mi ubicación" (UI-WEB-005)', async () => {
    // Arrange
    const user = userEvent.setup();
    let requestBody: { latitude?: number; longitude?: number } | undefined;
    const getCurrentPosition = vi.fn((success: PositionCallback) =>
      success({
        coords: { latitude: -25.3, longitude: -57.6 },
      } as GeolocationPosition),
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });
    server.use(
      http.post('/api/backend/services', async ({ request }) => {
        requestBody = (await request.json()) as {
          latitude?: number;
          longitude?: number;
        };
        return HttpResponse.json(buildService({ referenceId: 'new-svc-002' }), {
          status: 201,
        });
      }),
    );
    renderForm();
    await screen.findByLabelText('Título');
    expect(screen.queryByLabelText('Latitud')).toBeNull();
    expect(screen.queryByLabelText('Longitud')).toBeNull();

    await user.type(screen.getByLabelText('Título'), 'Arreglar canilla');
    await user.type(
      screen.getByLabelText('Descripción'),
      'Se rompió la canilla de la cocina',
    );
    await user.click(screen.getByLabelText('Categoría'));
    await user.click(await screen.findByRole('option', { name: 'Plomería' }));
    await user.click(screen.getByLabelText('Tipo de servicio'));
    await user.click(
      await screen.findByRole('option', { name: 'Instalación' }),
    );
    await user.type(screen.getByLabelText('Dirección'), 'Av. España 1234');

    // Act
    await user.click(screen.getByRole('button', { name: 'Usar mi ubicación' }));
    await user.click(
      screen.getByRole('button', { name: 'Solicitar profesional' }),
    );

    // Assert
    await vi.waitFor(() => expect(requestBody).toBeDefined());
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(requestBody?.latitude).toBeCloseTo(-25.3);
    expect(requestBody?.longitude).toBeCloseTo(-57.6);
  });

  it('si el navegador deniega la ubicación, avisa y deja elegirla en el mapa', async () => {
    // Arrange
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: (
          _ok: PositionCallback,
          fail: PositionErrorCallback,
        ) => fail({ code: 1 } as GeolocationPositionError),
      },
      configurable: true,
    });
    renderForm();
    await screen.findByLabelText('Título');

    // Act
    await user.click(screen.getByRole('button', { name: 'Usar mi ubicación' }));

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos obtener tu ubicación',
    );
    expect(screen.getByTestId('location-picker-map')).toBeInTheDocument();
  });

  it('el CTA usa el token primario, no el acento (UI-WEB-005)', async () => {
    renderForm();
    const cta = await screen.findByRole('button', {
      name: 'Solicitar profesional',
    });
    expect(cta.className).not.toMatch(/bg-accent/);
  });
});
