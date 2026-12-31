export type CaptchaMode = 'off' | 'shadow' | 'enforce';

/** Acciones con sesión: cada una tiene su modo (`actionModes`). Las de cuenta usan `mode`. */
export type CaptchaSessionActionKey = 'payment' | 'service_create';

/** Claves de `actions` del contrato; el valor es la etiqueta que viaja en el token. */
export type CaptchaActionKey =
  'login' | 'register' | 'reset' | 'email' | CaptchaSessionActionKey;

export type CaptchaConfig =
  | { mode: 'off' }
  | {
      /** Modo de los formularios de cuenta; `off` si solo hay acciones con sesión activas. */
      mode: CaptchaMode;
      actionModes: Record<CaptchaSessionActionKey, CaptchaMode>;
      siteKey: string;
      /** Origen (`esquema://host[:puerto]`) del servidor de captcha. */
      issuer: string;
      actions: Record<CaptchaActionKey, string>;
    };

export const CAPTCHA_OFF: CaptchaConfig = { mode: 'off' };

/** Modo que rige una acción; `off` si no hay captcha configurado. */
export function captchaModeFor(
  config: CaptchaConfig,
  action: CaptchaActionKey,
): CaptchaMode {
  if (!('siteKey' in config)) return 'off';
  return action === 'payment' || action === 'service_create'
    ? config.actionModes[action]
    : config.mode;
}
