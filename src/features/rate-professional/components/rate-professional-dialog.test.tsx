/**
 * Suite: RateProfessionalDialog (calificar al profesional, con opcion anonima)
 * Casos: CP-WEB-RAT-302 (DEF-WEB-022), ver test/qa/casos/CP-RAT.md
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: MSW; mensajes es.json.
 * Trazabilidad: DEF-WEB-022 (isAnonymous iba fijo en false).
 */
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@/test/render';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '@/test/msw/server';
import { createTestQueryClient } from '@/test/query-client';
import { RateProfessionalDialog } from './rate-professional-dialog';

async function renderAndOpen(onRequest: (body: unknown) => void) {
  server.use(
    http.post('/api/backend/ratings', async ({ request }) => {
      onRequest(await request.json());
      return HttpResponse.json({ referenceId: 'r1' }, { status: 201 });
    }),
  );
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RateProfessionalDialog
        serviceRequestId="svc-1"
        professionalUserReferenceId="pro-user-1"
        professionalName="Pro Aprobado"
      />
    </QueryClientProvider>,
  );
  await user.click(
    screen.getByRole('button', { name: 'Calificar profesional' }),
  );
  return user;
}

describe('RateProfessionalDialog', () => {
  it('envia isAnonymous en false por defecto', async () => {
    // Arrange
    const onRequest = vi.fn();
    const user = await renderAndOpen(onRequest);

    // Act
    await user.click(
      await screen.findByRole('button', { name: 'Enviar calificación' }),
    );

    // Assert
    await waitFor(() => expect(onRequest).toHaveBeenCalled());
    expect(onRequest.mock.calls[0][0]).toMatchObject({ isAnonymous: false });
  });

  it('envia isAnonymous en true al marcar la opcion anonima', async () => {
    // Arrange
    const onRequest = vi.fn();
    const user = await renderAndOpen(onRequest);

    // Act
    await user.click(
      await screen.findByRole('checkbox', {
        name: 'Calificar de forma anónima',
      }),
    );
    await user.click(
      screen.getByRole('button', { name: 'Enviar calificación' }),
    );

    // Assert
    await waitFor(() => expect(onRequest).toHaveBeenCalled());
    expect(onRequest.mock.calls[0][0]).toMatchObject({
      serviceRequestId: 'svc-1',
      professionalId: 'pro-user-1',
      isAnonymous: true,
    });
  });

  describe('consentimiento USER_CONTENT_LIABILITY_DISCLAIMER', () => {
    const version = {
      referenceId: 'ver-ucl',
      documentType: 'USER_CONTENT_LIABILITY_DISCLAIMER',
      version: '1.0',
      contentUrl: 'https://legal.example/ucl',
    };

    it('con el aviso pendiente pide la aceptación antes de calificar y luego envía', async () => {
      // Arrange
      const onRequest = vi.fn();
      const accepted: string[] = [];
      server.use(
        http.get('/api/backend/legal/consents/pending', () =>
          HttpResponse.json(accepted.length ? [] : [version]),
        ),
        http.post('/api/backend/legal/consents/:id/accept', ({ params }) => {
          accepted.push(String(params.id));
          return HttpResponse.json({}, { status: 201 });
        }),
      );
      const user = await renderAndOpen(onRequest);

      // Act
      await user.click(
        await screen.findByRole('button', { name: 'Enviar calificación' }),
      );
      const consent = await screen.findByTestId('consent-required-dialog');
      expect(onRequest).not.toHaveBeenCalled();
      await user.click(
        await within(consent).findByRole('button', {
          name: 'Acepto y continuar',
        }),
      );

      // Assert
      await waitFor(() => expect(onRequest).toHaveBeenCalledTimes(1));
      expect(accepted).toEqual(['ver-ucl']);
    });

    it('si el backend responde 403 CONSENT_REQUIRED abre el diálogo y reintenta al aceptar (409 cuenta como éxito)', async () => {
      // Arrange: el precheck no ve pendientes la primera vez (carrera), el POST da 403.
      let pendingCalls = 0;
      let posts = 0;
      server.use(
        http.get('/api/backend/legal/consents/pending', () => {
          pendingCalls += 1;
          return HttpResponse.json(pendingCalls === 1 ? [] : [version]);
        }),
        http.post('/api/backend/legal/consents/:id/accept', () =>
          HttpResponse.json({ message: 'Ya aceptada' }, { status: 409 }),
        ),
        http.post('/api/backend/ratings', () => {
          posts += 1;
          return posts === 1
            ? HttpResponse.json(
                {
                  success: false,
                  error: {
                    code: 403,
                    message: 'Consentimiento requerido',
                    error: 'Forbidden',
                    errorCode: 'CONSENT_REQUIRED',
                    timestamp: '2026-12-21T00:00:00.000Z',
                    path: '/ratings',
                  },
                },
                { status: 403 },
              )
            : HttpResponse.json({ referenceId: 'r2' }, { status: 201 });
        }),
      );
      const user = userEvent.setup();
      render(
        <QueryClientProvider client={createTestQueryClient()}>
          <RateProfessionalDialog
            serviceRequestId="svc-1"
            professionalUserReferenceId="pro-user-1"
            professionalName="Pro Aprobado"
          />
        </QueryClientProvider>,
      );
      await user.click(
        screen.getByRole('button', { name: 'Calificar profesional' }),
      );

      // Act
      await user.click(
        await screen.findByRole('button', { name: 'Enviar calificación' }),
      );
      const consent = await screen.findByTestId('consent-required-dialog');
      await user.click(
        await within(consent).findByRole('button', {
          name: 'Acepto y continuar',
        }),
      );

      // Assert
      await waitFor(() => expect(posts).toBe(2));
    });
  });
});
