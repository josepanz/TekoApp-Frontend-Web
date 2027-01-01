'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { CAPTCHA_OFF, type CaptchaConfig } from '@/core/captcha/types';

const CaptchaContext = createContext<CaptchaConfig>(CAPTCHA_OFF);

/** Entrega a los formularios la configuración leída en el servidor. Sin proveedor: apagado. */
export function CaptchaProvider({
  config,
  children,
}: {
  config: CaptchaConfig;
  children: ReactNode;
}) {
  return (
    <CaptchaContext.Provider value={config}>{children}</CaptchaContext.Provider>
  );
}

export function useCaptchaConfig(): CaptchaConfig {
  return useContext(CaptchaContext);
}
