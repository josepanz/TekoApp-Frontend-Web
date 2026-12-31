// Doble del captcha para los e2e: config del backend, iframe del widget (mismo protocolo
// postMessage que guardian) y verificación de un solo uso. NUNCA se habla con el guardian real.
// El issuer es `http://localhost:<puerto>`: otro origen que el del backend (127.0.0.1), así la CSP
// de la Web tiene que permitirlo de verdad.
const BASE = '/tekoapp-backend/api/v1';

const DEFAULT_STATE = {
  mode: 'off',
  unavailable: false,
  silent: false,
  // `providerRender: "host"`: el iframe le pide el proveedor a la página.
  host: false,
};
const PROVIDER_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
let state = { ...DEFAULT_STATE };
const used = new Set();

function frameHtml() {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Captcha simulado</title>
<style>
  body{margin:0;font:14px system-ui,sans-serif}
  div{box-sizing:border-box;height:70px;display:flex;align-items:center;padding:0 16px;
      border:1px solid #d4d4d8;border-radius:8px;background:#fafafa;color:#18181b}
  body.dark div{border-color:#3f3f46;background:#18181b;color:#fafafa}
</style></head><body><div role="status" id="box">Captcha simulado</div>
<script>
  const silent = ${JSON.stringify(state.silent)};
  const host = ${JSON.stringify(state.host)};
  const q = new URLSearchParams(location.search);
  const parentOrigin = q.get('origin');
  const action = q.get('action') || 'sin-accion';
  if (q.get('theme') === 'dark') document.body.className = 'dark';
  const send = (msg) => parent.postMessage({ ns: 'guardian-captcha', ...msg }, parentOrigin);
  let issued = 0;
  const issue = () => {
    send({ type: 'token', token: 'fake-captcha-' + action + '-' + crypto.randomUUID(),
           expiresAt: Math.floor(Date.now() / 1000) + 300 });
    const box = document.getElementById('box');
    box.dataset.issued = String(++issued);
    box.textContent = 'Captcha simulado: verificado';
  };
  let requestId;
  const askProvider = () => {
    requestId = crypto.randomUUID();
    parent.postMessage({ type: 'guardian-captcha:provider-render', id: requestId,
      provider: 'turnstile', siteKey: 'fake-provider-key',
      scriptUrl: '${PROVIDER_SCRIPT}', action: 'guardian-captcha' }, parentOrigin);
  };
  const start = host ? askProvider : issue;
  addEventListener('message', (e) => {
    if (e.origin !== parentOrigin || e.source !== parent) return;
    if (e.data?.type === 'guardian-captcha:provider-token' && e.data.id === requestId) issue();
    if (!silent && (e.data?.type === 'reset' || e.data?.type === 'refresh')) start();
    // \`setTheme\` del widget: guardian cambia el tema sin recargar el iframe.
    if (e.data?.type === 'theme') document.body.className = e.data.theme === 'dark' ? 'dark' : '';
  });
  send({ type: 'ready' });
  if (!silent) start();
</script></body></html>`;
}

function errorEnvelope(code, errorCode, message) {
  return { success: false, error: { code, message, errorCode } };
}

/** Acción protegida que corresponde a cada ruta del backend. */
function actionFor(pathname) {
  if (pathname === `${BASE}/auth/login`) return 'login';
  if (pathname === `${BASE}/auth/change-expired-password`) return 'login';
  if (pathname === `${BASE}/onboarding`) return 'register';
  if (pathname === `${BASE}/auth/email/send-password-reset`) return 'reset';
  if (pathname.startsWith(`${BASE}/auth/email/send-`)) return 'email';
  return null;
}

/** `true` si la petición ya quedó respondida. */
export async function handleCaptcha(req, res, url, port, readBody, sendJson) {
  if (req.method === 'POST' && url.pathname === '/__test__/captcha') {
    state = { ...DEFAULT_STATE, ...(await readBody(req)) };
    used.clear();
    sendJson(res, 200, state);
    return true;
  }
  if (url.pathname === `${BASE}/auth/captcha-config`) {
    const off = state.mode === 'off';
    sendJson(res, 200, {
      success: true,
      data: {
        mode: state.mode,
        siteKey: off ? null : 'fake-site-key',
        issuer: off ? null : `http://localhost:${port}`,
        actions: {
          login: 'login',
          register: 'register',
          reset: 'reset',
          email: 'email',
        },
      },
    });
    return true;
  }
  if (url.pathname === '/captcha/v1/frame') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(frameHtml());
    return true;
  }

  const action = req.method === 'POST' ? actionFor(url.pathname) : null;
  if (!action || state.mode !== 'enforce') return false;
  if (state.unavailable) {
    sendJson(
      res,
      503,
      errorEnvelope(503, 'CAPTCHA_UNAVAILABLE', 'Captcha no disponible'),
    );
    return true;
  }
  const token = String(req.headers['x-captcha-token'] ?? '');
  if (!token.startsWith(`fake-captcha-${action}-`) || used.has(token)) {
    sendJson(
      res,
      403,
      errorEnvelope(403, 'CAPTCHA_REQUIRED', 'Captcha requerido'),
    );
    return true;
  }
  used.add(token);
  return false;
}
