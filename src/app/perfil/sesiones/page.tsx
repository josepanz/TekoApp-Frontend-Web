import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { getSession } from '@/core/auth/session';
import { BRAND_NAME } from '@/design-system/tokens/brand';
import { SessionsList } from '@/features/sessions/components/sessions-list';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('sessions');
  return { title: `${t('metaTitle')} — ${BRAND_NAME}` };
}

// Fuera de los shells con sidebar, igual que `/perfil`: la usan los dos roles.
export default async function SesionesPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const t = await getTranslations('sessions');

  return (
    <main className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-6 p-4 sm:p-6">
      <Link
        href="/perfil"
        className="text-muted-foreground hover:text-foreground flex items-center gap-1 self-start text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t('back')}
      </Link>
      <div>
        <h1 className="font-heading text-2xl font-semibold">{t('title')}</h1>
        <p className="text-muted-foreground text-sm">{t('subtitle')}</p>
      </div>
      <p className="text-muted-foreground text-sm">{t('delayHint')}</p>
      <SessionsList />
    </main>
  );
}
