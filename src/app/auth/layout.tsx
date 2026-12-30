import { Suspense } from 'react';
import { BrandGradientBackground } from '@/components/layout/brand-gradient-background';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { Skeleton } from '@/components/ui/skeleton';
import { ServerCaptchaProvider } from '@/features/auth/captcha/server-captcha-provider';
import { BRAND_NAME } from '@/design-system/tokens/brand';

// Pantallas que abren los links de correo: se usan con o sin sesión.
export default function AccountLinkLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <BrandGradientBackground className="relative flex min-h-svh flex-col items-center justify-center gap-8 p-6 text-white">
      <div className="absolute top-4 right-4">
        <LanguageSwitcher />
      </div>
      <p className="font-heading text-3xl font-semibold tracking-tight">
        {BRAND_NAME}
      </p>
      <main className="bg-card text-card-foreground w-full max-w-sm rounded-xl p-6 shadow-lg">
        {/* useSearchParams() en las vistas exige un límite de Suspense. */}
        <Suspense fallback={<Skeleton className="h-40 w-full" />}>
          <ServerCaptchaProvider>{children}</ServerCaptchaProvider>
        </Suspense>
      </main>
    </BrandGradientBackground>
  );
}
