// Cliente de máquina del BFF: emisor de tokens falso (`client_credentials`) y la exigencia del
// Bearer en las rutas previas a la sesión, como `ClientAuthGuard` del backend real.
// `POST /__test__/client-tokens/revoke` invalida los tokens emitidos (el BFF tiene que pedir otro).
const BASE = '/tekoapp-backend/api/v1';
export const ISSUER_PATH = '/guardian';
export const CLIENT_ID = 'e2e-test-client';
export const CLIENT_SECRET = 'e2e-test-secret';

const PRE_SESSION = new Set(
  [
    'auth/captcha-config',
    'auth/login',
    'auth/login/mfa',
    'auth/create-password',
    'auth/change-expired-password',
    'auth/forgot-password',
    'auth/nonce',
    'auth/public-key',
    'auth/refresh-token',
    'auth/logout',
    'auth/email/verify',
    'auth/email/send-verification',
    'auth/email/send-create-password',
    'auth/email/send-password-reset',
    'onboarding',
    'legal/documents/current',
  ].map((path) => `${BASE}/${path}`),
);

const issued = new Set();
let sequence = 0;

async function readForm(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return new URLSearchParams(raw);
}

export async function handleClientAuth(req, res, url, sendJson) {
  if (req.method === 'POST' && url.pathname === `${ISSUER_PATH}/oauth2/token`) {
    const form = await readForm(req);
    const expected = `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`;
    if (req.headers.authorization !== expected) {
      sendJson(res, 401, { error: 'invalid_client' });
    } else if (form.get('grant_type') !== 'client_credentials') {
      sendJson(res, 400, { error: 'unsupported_grant_type' });
    } else {
      const token = `fake-client-token-${++sequence}`;
      issued.add(token);
      sendJson(res, 200, {
        access_token: token,
        token_type: 'Bearer',
        expires_in: 900,
        scope: form.get('scope'),
      });
    }
    return true;
  }

  if (
    req.method === 'POST' &&
    url.pathname === '/__test__/client-tokens/revoke'
  ) {
    issued.clear();
    sendJson(res, 200, { revoked: true });
    return true;
  }

  if (PRE_SESSION.has(url.pathname)) {
    const token = /^Bearer (\S+)$/i.exec(req.headers.authorization ?? '')?.[1];
    if (!token || !issued.has(token)) {
      sendJson(res, 401, {
        success: false,
        error: {
          code: 401,
          message: 'Token de cliente inválido o expirado.',
          errorCode: 'CLIENT_UNAUTHORIZED',
        },
      });
      return true;
    }
  }
  return false;
}
