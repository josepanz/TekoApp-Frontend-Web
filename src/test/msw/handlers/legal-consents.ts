import { http, HttpResponse } from 'msw';

// Default: sin consentimientos pendientes (flag apagado o sin versión publicada), así los flujos
// de crear servicio/calificar siguen como antes. Los tests del consentimiento lo pisan.
export const legalConsentsHandlers = [
  http.get('/api/backend/legal/consents/pending', () => HttpResponse.json([])),
  http.post('/api/backend/legal/consents/:id/accept', () =>
    HttpResponse.json({}, { status: 201 }),
  ),
];
