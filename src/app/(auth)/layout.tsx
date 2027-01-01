import { ServerCaptchaProvider } from '@/features/auth/captcha/server-captcha-provider';

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <ServerCaptchaProvider>{children}</ServerCaptchaProvider>;
}
