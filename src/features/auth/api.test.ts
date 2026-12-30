/**
 * Suite: login, registro y pedido de links contra el BFF - contrato sin enumeración de cuentas.
 * Casos: CP-WEB-AUTH-001..004 (ver test/qa/casos/CP-AUTH.md), CP-WEB-ENUM-001..003 (CP-ENUM.md)
 * Tipo: unitaria   Prioridad: P0
 * Precondiciones: MSW (`server.use`) simula las respuestas del BFF; sin backend real.
 * Trazabilidad: bug conocido W1 (login:false se trataba como exito y redirigia)
 */
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { ApiError } from '@/core/api-client/errors';
import {
  INVALID_CREDENTIALS_MESSAGE,
  login,
  register,
  requestAccountLink,
} from './api';

const values = { email: 'a@b.com', password: 'x', rememberMe: false };

function stubLogin(status: number, body: Record<string, unknown>) {
  server.use(
    http.post('/api/auth/login', () => HttpResponse.json(body, { status })),
  );
}

async function catchError(): Promise<ApiError> {
  try {
    await login(values);
  } catch (error) {
    return error as ApiError;
  }
  throw new Error('login() debia rechazar');
}

describe('login()', () => {
  it('CP-WEB-AUTH-001: 401 INVALID_CREDENTIALS -> mensaje generico, rechaza', async () => {
    stubLogin(401, {
      success: false,
      error: {
        code: 401,
        message: 'detalle interno',
        error: 'Unauthorized',
        errorCode: 'INVALID_CREDENTIALS',
      },
    });
    const error = await catchError();
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(401);
    expect(error.message).toBe(INVALID_CREDENTIALS_MESSAGE);
  });

  it('CP-WEB-AUTH-002: un 401 conserva el errorCode del backend (USER_BLOCKED)', async () => {
    stubLogin(401, {
      success: false,
      error: { code: 401, message: 'detalle', errorCode: 'USER_BLOCKED' },
    });
    const error = await catchError();
    expect(error.errorCode).toBe('USER_BLOCKED');
    expect(error.message).toBe(INVALID_CREDENTIALS_MESSAGE);
  });

  it('CP-WEB-AUTH-003: 200 con cualquier otro login:false -> error, no exito', async () => {
    stubLogin(200, { success: true, data: { login: false } });
    const error = await catchError();
    expect(error.errorCode).toBe('LOGIN_FAILED');
  });

  it('CP-WEB-AUTH-004: 200 login:true resuelve con el resultado', async () => {
    stubLogin(200, { success: true, data: { login: true } });
    await expect(login(values)).resolves.toMatchObject({ login: true });
  });
});

describe('register()', () => {
  it('CP-WEB-ENUM-001: un 202 uniforme resuelve sin datos de la cuenta', async () => {
    server.use(
      http.post('/api/auth/register', () =>
        HttpResponse.json(
          { success: true, data: { accepted: true, message: 'ok' } },
          { status: 202 },
        ),
      ),
    );
    await expect(
      register({
        firstName: 'A',
        lastName: 'B',
        email: 'a@b.com',
        phoneNumber: '0981',
        password: 'password1',
        confirmPassword: 'password1',
        acceptTerms: true,
      }),
    ).resolves.toBeUndefined();
  });
});

describe('requestAccountLink()', () => {
  const route = '/api/backend/auth/email/send-password-reset';

  it('CP-WEB-ENUM-002: el 202 resuelve', async () => {
    server.use(http.post(route, () => HttpResponse.json({}, { status: 202 })));
    await expect(
      requestAccountLink('reset', 'a@b.com'),
    ).resolves.toBeUndefined();
  });

  it.each([400, 429, 502])(
    'CP-WEB-ENUM-003: un %i no se disfraza de éxito',
    async (status) => {
      server.use(http.post(route, () => HttpResponse.json({}, { status })));
      await expect(requestAccountLink('reset', 'a@b.com')).rejects.toThrow();
    },
  );
});
