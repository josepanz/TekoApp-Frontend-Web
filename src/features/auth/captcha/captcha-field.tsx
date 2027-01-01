'use client';

import { GuardianCaptcha } from '@josepanz/guardian-captcha-widget/react';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useLayoutEffect } from 'react';
import {
  BRAND_PRIMARY_HEX,
  BRAND_RADIUS_PX,
} from '@/design-system/tokens/brand';
import { captchaModeFor } from '@/core/captcha/types';
import { useCaptchaConfig } from './captcha-context';
import type { CaptchaController } from './use-captcha';

/** Widget de guardian (iframe aislado). Con el captcha apagado no renderiza nada. */
export function CaptchaField({ captcha }: { captcha: CaptchaController }) {
  const config = useCaptchaConfig();
  const t = useTranslations('auth.captcha');
  const locale = useLocale();
  const { resolvedTheme } = useTheme();
  const theme =
    resolvedTheme === 'light' || resolvedTheme === 'dark'
      ? resolvedTheme
      : 'auto';
  const { action, widgetRef, setToken } = captcha;

  // Cambiar de idioma remonta el widget: el token anterior se descarta. En layout effect para que
  // corra antes de que el widget nuevo (effect del adapter) pueda entregar el suyo.
  // El tema no remonta (el adapter llama `setTheme`); si el proveedor hay que redibujarlo, el widget
  // avisa con `onExpired`.
  useLayoutEffect(() => {
    setToken(undefined);
  }, [locale, setToken]);

  if (!('siteKey' in config) || captchaModeFor(config, action) === 'off') {
    return null;
  }

  return (
    // `color-scheme: normal`: sin esto el navegador pinta un fondo blanco detrás del iframe en tema oscuro.
    <div
      role="group"
      aria-label={t('label')}
      className="min-h-[70px] [&_iframe]:[color-scheme:normal]"
    >
      <GuardianCaptcha
        ref={widgetRef}
        sitekey={config.siteKey}
        baseUrl={config.issuer}
        action={config.actions[action]}
        locale={locale}
        theme={theme}
        primary={BRAND_PRIMARY_HEX}
        radius={BRAND_RADIUS_PX}
        size="flexible"
        providerSize="flexible"
        onToken={setToken}
        onExpired={() => setToken(undefined)}
      />
    </div>
  );
}
