import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { getCaptchaConfig } from '@/core/captcha/config';
import { CaptchaProvider } from './captcha-context';

/** Server Component: lee la configuración en cada request (nunca en el build). */
export async function ServerCaptchaProvider({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  return (
    <CaptchaProvider config={await getCaptchaConfig()}>
      {children}
    </CaptchaProvider>
  );
}
