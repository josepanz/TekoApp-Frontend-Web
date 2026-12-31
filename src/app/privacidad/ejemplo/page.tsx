import type { Metadata } from 'next';
import { getMessages, getTranslations } from 'next-intl/server';
import { TriangleAlertIcon } from 'lucide-react';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { BRAND_NAME } from '@/design-system/tokens/brand';

/** Orden de las secciones de la plantilla; los textos viven en `privacy.example.sections`. */
const SECTION_IDS = [
  'controller',
  'scope',
  'data',
  'purposes',
  'legalBasis',
  'sharing',
  'transfers',
  'retention',
  'rights',
  'exercise',
  'security',
  'minors',
  'cookies',
  'ai',
  'changes',
  'contact',
  'effective',
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('privacy.example');
  return {
    title: `${t('title')} · ${BRAND_NAME}`,
    robots: { index: false, follow: false },
  };
}

/** Plantilla pública de ejemplo (no es la política vigente): no requiere sesión ni backend. */
export default async function PrivacyExamplePage() {
  const [t, messages] = await Promise.all([
    getTranslations('privacy.example'),
    getMessages(),
  ]);
  const content = messages.privacy.example.sections;
  const sections = SECTION_IDS.map((id) => ({ id, ...content[id] }));

  return (
    <main
      data-print-document
      className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6 leading-relaxed"
    >
      <div className="flex justify-end print:hidden">
        <LanguageSwitcher />
      </div>

      <Alert role="note" variant="warning">
        <TriangleAlertIcon aria-hidden />
        <AlertTitle>{t('banner')}</AlertTitle>
      </Alert>

      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        {t('title')}
      </h1>

      <nav aria-labelledby="toc-title" className="rounded-lg border p-4">
        <h2 id="toc-title" className="mb-2 font-heading font-semibold">
          {t('tocTitle')}
        </h2>
        <ol className="list-decimal pl-6">
          {sections.map(({ id, title }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="rounded-sm underline-offset-3 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {sections.map(({ id, title, guidance, paragraphs, items }, index) => (
        <section
          key={id}
          id={id}
          aria-labelledby={`${id}-title`}
          className="flex scroll-mt-6 flex-col gap-3"
        >
          <h2
            id={`${id}-title`}
            className="break-after-avoid font-heading text-xl font-semibold"
          >
            {index + 1}. {title}
          </h2>
          <p className="border-l-2 pl-3 text-sm text-muted-foreground italic">
            {t('guidanceLabel')} {guidance}
          </p>
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {items.length > 0 && (
            <ul className="flex list-disc flex-col gap-1 pl-6">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  );
}
