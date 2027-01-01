// Doble de las rutas de MFA del backend. Códigos fijos: `123456` es el válido, `999999` simula un
// desafío vencido y `abcde-fgh23` es el código de recuperación. `POST /__test__/mfa {enabled}` deja
// el estado en el punto que cada spec necesita.
const BASE = '/tekoapp-backend/api/v1/auth';
export const MFA_EMAIL = 'mfa@tekoapp.com.py';
const SECRET = 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP';
const VALID_CODE = '123456';
const RECOVERY_CODE = 'abcde-fgh23';
const RECOVERY_CODES = [
  'abcde-fgh23',
  'bcdef-ghi34',
  'cdefg-hij45',
  'defgh-ijk56',
  'efghi-jkl67',
  'fghij-klm72',
  'ghijk-lmn23',
  'hijkl-mno34',
  'ijklm-nop45',
  'jklmn-opq56',
];

let enabled = false;

function fail(sendJson, res, status, errorCode) {
  sendJson(res, status, {
    success: false,
    error: { code: status, message: errorCode, errorCode },
  });
}

const ok = (sendJson, res, data) => sendJson(res, 200, { success: true, data });

/** Devuelve `true` si atendió el pedido. */
export async function handleMfa(req, res, url, readBody, sendJson, session) {
  const path = url.pathname;
  const post = req.method === 'POST';

  if (post && path === '/__test__/mfa') {
    enabled = Boolean((await readBody(req)).enabled);
    sendJson(res, 200, { enabled });
    return true;
  }

  if (post && path === `${BASE}/login/mfa`) {
    const { mfaToken, code, recoveryCode } = await readBody(req);
    if (mfaToken !== 'fake-mfa-token' || code === '999999') {
      fail(sendJson, res, 401, 'MFA_CHALLENGE_EXPIRED');
    } else if (code === VALID_CODE || recoveryCode === RECOVERY_CODE) {
      session(res);
    } else {
      fail(sendJson, res, 401, 'MFA_INVALID_CODE');
    }
    return true;
  }

  if (path !== `${BASE}/mfa` && !path.startsWith(`${BASE}/mfa/`)) return false;
  if (!req.headers.authorization?.startsWith('Bearer ')) {
    fail(sendJson, res, 401, 'UNAUTHORIZED');
    return true;
  }

  if (req.method === 'GET' && path === `${BASE}/mfa`) {
    ok(sendJson, res, {
      enabled,
      enabledAt: enabled ? '2026-12-01T13:00:00.000Z' : null,
      recoveryCodesRemaining: enabled ? RECOVERY_CODES.length : 0,
    });
    return true;
  }

  const body = post ? await readBody(req) : {};
  if (post && path === `${BASE}/mfa/enroll`) {
    ok(sendJson, res, {
      secret: SECRET,
      otpauthUri: `otpauth://totp/TekoApp:ana%40tekoapp.com.py?secret=${SECRET}&issuer=TekoApp`,
    });
  } else if (post && path === `${BASE}/mfa/enroll/confirm`) {
    if (body.code !== VALID_CODE) {
      fail(sendJson, res, 400, 'MFA_INVALID_CODE');
    } else {
      enabled = true;
      ok(sendJson, res, { recoveryCodes: RECOVERY_CODES });
    }
  } else if (post && path === `${BASE}/mfa/disable`) {
    if (body.code !== VALID_CODE && body.recoveryCode !== RECOVERY_CODE) {
      fail(sendJson, res, 400, 'MFA_INVALID_CREDENTIALS');
    } else {
      enabled = false;
      res.writeHead(204);
      res.end();
    }
  } else if (post && path === `${BASE}/mfa/recovery-codes`) {
    if (body.code !== VALID_CODE) {
      fail(sendJson, res, 400, 'MFA_INVALID_CODE');
    } else {
      ok(sendJson, res, { recoveryCodes: RECOVERY_CODES });
    }
  } else {
    return false;
  }
  return true;
}
