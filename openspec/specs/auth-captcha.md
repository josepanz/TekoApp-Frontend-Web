# Captcha en las pantallas públicas de cuenta

AUTH-1 slice 5. Motor: guardian (`@josepanz/guardian-captcha-widget`, adapter `./react`). La Web solo embebe el
widget; el proveedor externo y el respaldo los resuelve guardian. El backend es quien verifica el token.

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

- La configuración se lee en el servidor, solo para las pantallas de autenticación (Basic Auth de cliente), y se cachea 30 s (`CAPTCHA_CONFIG_TTL_MS`). Si
  falla se conserva el último valor; sin valor previo, apagado. La Web nunca bloquea por su cuenta.
- `off`: no se renderiza nada ni se envía cabecera. `shadow` y `enforce` se ven igual en la Web.
- El token es de un solo uso: se consume al enviar y el widget se reinicia después de cada intento.
- Enviar antes de tener token no se bloquea: responde el backend.
- El BFF (`/api/auth/login`, `/api/auth/register` y `/api/backend/*`) reenvía la cabecera.
- CSP: `CAPTCHA_FRAME_ORIGIN` (variable de la Web, opcional) se agrega a `frame-src` en todas las rutas. Es un
  origen `https` sin ruta (`http` solo en loopback). `proxy.ts` no consulta al backend: un arranque en frío
  no demora las páginas. El widget corre en un iframe con su propia CSP, así que `script-src` y
  `connect-src` no cambian.
- Si el origen del `issuer` no coincide con `CAPTCHA_FRAME_ORIGIN` (o la variable está vacía), se registra un
  aviso y no se muestra el widget. Con el backend en `enforce`, los envíos se rechazan hasta corregirlo.

## Fuera de alcance

- La Web no tiene pantalla de cambio de contraseña vencida: solo el proxy reenvía la cabecera.
- Guardar contraseña desde un enlace (`reset-password`, `set-password`) y verificar correo no llevan captcha.

## Puesta en marcha

Definir `CAPTCHA_FRAME_ORIGIN` en la Web antes de activar el captcha en el backend. El sitio dado de alta en guardian tiene que incluir el hostname de la Web entre sus `hostnames`; si no, el iframe
responde 404.
