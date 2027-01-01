import Link from 'next/link';
import { BrandGradientBackground } from '@/components/layout/brand-gradient-background';
import { Button } from '@/components/ui/button';
import { getSession } from '@/core/auth/session';
import { isStaffUser } from '@/core/auth/permissions';
import { ClientHomeServices } from '@/features/my-services/components/client-home-services';
import { MyRatingStatsCard } from '@/features/my-ratings/components/my-rating-stats-card';
import { RecruitProfessionalCta } from '@/features/professional-application/components/recruit-professional-cta';
import { ProModeLink } from '@/features/professional-profile/components/pro-mode-link';
import { getTranslations } from 'next-intl/server';

// Home del modo Cliente — el layout ((client)/layout.tsx) ya valida la sesión.
// Jerarquía (UI-WEB-007): un CTA principal, el servicio en curso y los últimos servicios; los
// accesos de modo (profesional/admin) quedan como links secundarios.
export default async function ClientHomePage() {
  const t = await getTranslations('pages.client.home');
  const session = await getSession();
  const showAdminLink = session ? isStaffUser(session.permissions) : false;

  return (
    <div className="flex flex-col gap-6">
      <BrandGradientBackground className="flex flex-col gap-4 rounded-xl p-6 text-white">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {t('greeting', { name: session?.firstName ?? '' })}
          </h1>
          <p className="text-white/80">{t('description')}</p>
        </div>
        <div>
          <Button
            size="lg"
            className="bg-white text-[var(--teko-primary-700)] hover:bg-white/90"
            nativeButton={false}
            render={<Link href="/solicitar">{t('requestCta')}</Link>}
          />
        </div>
      </BrandGradientBackground>

      <ClientHomeServices />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Link
          href="/profesionales"
          className="text-primary underline-offset-4 hover:underline"
        >
          {t('browseCta')}
        </Link>
        <ProModeLink />
        {showAdminLink && (
          <Link
            href="/admin"
            className="text-primary underline-offset-4 hover:underline"
          >
            {t('adminCta')}
          </Link>
        )}
      </div>

      <RecruitProfessionalCta />

      <MyRatingStatsCard />
    </div>
  );
}
