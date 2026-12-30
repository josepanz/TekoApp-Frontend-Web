export type CaptchaMode = 'off' | 'shadow' | 'enforce';

/** Claves de `actions` del contrato; el valor es la etiqueta que viaja en el token. */
export type CaptchaActionKey = 'login' | 'register' | 'reset' | 'email';

export type CaptchaConfig =
  | { mode: 'off' }
  | {
      mode: Exclude<CaptchaMode, 'off'>;
      siteKey: string;
      /** Origen (`esquema://host[:puerto]`) del servidor de captcha. */
      issuer: string;
      actions: Record<CaptchaActionKey, string>;
    };

export const CAPTCHA_OFF: CaptchaConfig = { mode: 'off' };
