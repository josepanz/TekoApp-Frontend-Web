'use client';

import type { GuardianCaptchaHandle } from '@josepanz/guardian-captcha-widget/react';
import { useCallback, useRef } from 'react';
import type { CaptchaActionKey } from '@/core/captcha/types';

/**
 * Estado del captcha de un formulario. El token es de un solo uso: `takeToken` lo consume y
 * `reset` (después de cada intento) pide otro.
 */
export function useCaptcha(action: CaptchaActionKey) {
  const widgetRef = useRef<GuardianCaptchaHandle>(null);
  const tokenRef = useRef<string | undefined>(undefined);

  const setToken = useCallback((token: string | undefined) => {
    tokenRef.current = token;
  }, []);

  const takeToken = useCallback(() => {
    const token = tokenRef.current;
    tokenRef.current = undefined;
    return token;
  }, []);

  const reset = useCallback(() => {
    tokenRef.current = undefined;
    widgetRef.current?.reset();
  }, []);

  return { action, widgetRef, setToken, takeToken, reset };
}

export type CaptchaController = ReturnType<typeof useCaptcha>;
