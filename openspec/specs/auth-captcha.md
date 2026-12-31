# Captcha en las pantallas de cuenta, pago y solicitudes

AUTH-1 slice 5. Motor: guardian (`@josepanz/guardian-captcha-widget`, adapter `./react`). La Web solo embebe el
widget; el respaldo lo resuelve guardian. El proveedor externo lo elige guardian y se dibuja dentro de su iframe
(`providerRender: "frame"`) o en la página de la Web (`"host"`, widget 1.13.0 o superior; lo maneja el paquete,
sin código propio). El backend es quien verifica el token.

## Contrato

`GET /v1/auth/captcha-config` → `data: { mode: "off"|"shadow"|"enforce", siteKey, issuer, actions }`.

| Pantalla / llamada                                      | Acción     |
| ------------------------------------------------------- | ---------- |
| Login, cambio de contraseña vencida                     | `login`    |
| Registro (`onboarding`)                                 | `register` |
| `auth/email/send-password-reset`                        | `reset`    |
| `auth/email/send-verification` y `send-create-password` | `email`    |

El token viaja en `X-Captcha-Token`. Errores: 403 `CAPTCHA_REQUIRED` y 503 `CAPTCHA_UNAVAILABLE`, cada uno con
su mensaje.

## Comportamiento

- La configuración se lee en el servidor, solo para las pantallas de autenticación (token de cliente de guardian), y se cachea 30 s (`CAPTCHA_CONFIG_TTL_MS`). Si
  falla se conserva el último valor; sin valor previo, apagado. La Web nunca bloquea por su cuenta.
- `off`: no se renderiza nada ni se envía cabecera. `shadow` y `enforce` se ven igual en la Web.
- Apariencia (widget 1.14.0): tema resuelto del selector de la app (no el del sistema operativo), idioma de la
  app y, en modo `host`, proveedor a lo ancho del formulario (`providerSize="flexible"`). Cambiar el tema no
  remonta el widget (`setTheme`); si el proveedor ya había dado el token, se descarta y se verifica de nuevo.
  Cambiar el idioma remonta el widget y descarta el token.
- El token es de un solo uso: se consume al enviar y el widget se reinicia después de cada intento.
- Enviar antes de tener token no se bloquea: responde el backend.
- El BFF (`/api/auth/login`, `/api/auth/register` y `/api/backend/*`) reenvía la cabecera.
- CSP: `CAPTCHA_FRAME_ORIGIN` (variable de la Web, opcional) se agrega a `frame-src` en todas las rutas. Es un
  origen `https` sin ruta (`http` solo en loopback). `proxy.ts` no consulta al backend: un arranque en frío
  no demora las páginas.
- CSP en modo `host`: con `CAPTCHA_FRAME_ORIGIN` válido, los orígenes de `CAPTCHA_PROVIDER_ORIGINS` (default
  `https://challenges.cloudflare.com`) se agregan a `script-src` y `frame-src`. Sin captcha no se abre nada.
  `connect-src` no cambia (Turnstile y reCAPTCHA no lo necesitan); hCaptcha no está soportado.
- El iframe de guardian se crea con `referrerpolicy="origin"`: ese atributo prevalece sobre `Referrer-Policy`
  para su carga y envía solo el origen (nunca la ruta ni el token de `/auth/*`).
- Si el origen del `issuer` no coincide con `CAPTCHA_FRAME_ORIGIN` (o la variable está vacía), se registra un
  aviso y no se muestra el widget. Con el backend en `enforce`, los envíos se rechazan hasta corregirlo.

## Pago y alta de solicitudes

- `actionModes.payment` y `actionModes.service_create` rigen esas acciones; sin `actionModes`, apagadas.
- El modo cliente lee la configuración en `app/(client)/layout.tsx`.
- Pagar: el token va en `POST /payments`, que cubre la primera sesión de checkout; con un pago pendiente
  va en `checkout-session`. Con captcha activo, el reintento no inicia solo.

## Fuera de alcance

- La Web no tiene pantalla de cambio de contraseña vencida: solo el proxy reenvía la cabecera.
- Guardar contraseña desde un enlace (`reset-password`, `set-password`) y verificar correo no llevan captcha.

## Puesta en marcha

Definir `CAPTCHA_FRAME_ORIGIN` en la Web antes de activar el captcha en el backend. El sitio dado de alta en guardian tiene que incluir el hostname de la Web entre sus `hostnames`; si no, el iframe
responde 404.

Para el modo `host`, desplegar antes la Web con este widget y después configurar el sitio
(`widget.providerRender: "host"`): guardian exige entonces que el `hostname` que informa el proveedor sea uno de
los del sitio. Con un widget anterior a 1.13.0 el iframe informa `provider-host-unavailable`.
