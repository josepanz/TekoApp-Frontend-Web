import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { ExternalLinkIcon, FileTextIcon } from 'lucide-react';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { getPrivacyPolicy } from '@/core/legal/privacy-policy';
import { BRAND_NAME } from '@/design-system/tokens/brand';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('privacy');
  return { title: `${t('title')} · ${BRAND_NAME}` };
}

/** Página pública (la enlaza el pie del captcha): no requiere sesión. */
export default async function PrivacyPage() {
  const [t, format, policy] = await Promise.all([
    getTranslations('privacy'),
    getFormatter(),
    getPrivacyPolicy(),
  ]);

  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center p-6">
      <div className="absolute top-4 right-4">
        <LanguageSwitcher />
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {t('title')}
          </h1>
          <p className="text-muted-foreground">
            {t('subtitle', { brand: BRAND_NAME })}
          </p>
        </CardHeader>
        <CardContent>
          {policy.status === 'found' ? (
            <div className="flex flex-col items-start gap-4">
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                <dt className="text-muted-foreground">{t('version')}</dt>
                <dd>{policy.version}</dd>
                <dt className="text-muted-foreground">{t('publishedAt')}</dt>
                <dd>
                  <time dateTime={policy.publishedAt}>
                    {/* Fecha de calendario: en UTC para que no retroceda un día. */}
                    {format.dateTime(new Date(policy.publishedAt), {
                      dateStyle: 'long',
                      timeZone: 'UTC',
                    })}
                  </time>
                </dd>
              </dl>
              <a
                href={policy.contentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ size: 'lg' })}
              >
                <FileTextIcon aria-hidden />
                {t('open')}
                <ExternalLinkIcon aria-hidden />
              </a>
            </div>
          ) : (
            <EmptyState
              variant={policy.status === 'missing' ? 'empty' : 'error'}
              title={t(`${policy.status}.title`)}
              description={t(`${policy.status}.description`)}
            />
          )}
        </CardContent>
      </Card>
    </main>
  );
}
