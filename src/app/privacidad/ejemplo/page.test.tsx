/**
 * Suite: plantilla de ejemplo `/privacidad/ejemplo`.
 * Casos: CP-WEB-LEG-011..013 (ver test/qa/casos/CP-LEG.md)
 * Tipo: unitaria   Prioridad: P2
 * Precondiciones: textos reales de `messages/{es,en}.json`.
 */
import { render, screen, within } from '@testing-library/react';
import { createTranslator } from 'next-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../../../messages/en.json';
import es from '../../../../messages/es.json';
import PrivacyExamplePage, { generateMetadata } from './page';

let locale: 'es' | 'en' = 'es';

vi.mock('next-intl/server', () => ({
  getMessages: async () => (locale === 'es' ? es : en),
  getTranslations: async () =>
    createTranslator({
      locale,
      messages: locale === 'es' ? es : en,
      namespace: 'privacy.example',
    }),
}));
vi.mock('@/components/layout/language-switcher', () => ({
  LanguageSwitcher: () => null,
}));

describe('PrivacyExamplePage', () => {
  beforeEach(() => {
    locale = 'es';
  });

  it.each([
    ['es', es],
    ['en', en],
  ] as const)(
    'CP-WEB-LEG-011 muestra el aviso de ejemplo y las 17 secciones (%s)',
    async (current, messages) => {
      locale = current;

      render(await PrivacyExamplePage());

      expect(screen.getByRole('note')).toHaveTextContent(
        messages.privacy.example.banner,
      );
      const titles = Object.values(messages.privacy.example.sections).map(
        (section, index) => `${index + 1}. ${section.title}`,
      );
      expect(
        screen
          .getAllByRole('heading', { level: 2 })
          .slice(1)
          .map((heading) => heading.textContent),
      ).toEqual(titles);
    },
  );

  it('CP-WEB-LEG-012 el índice enlaza cada sección por ancla', async () => {
    const { container } = render(await PrivacyExamplePage());

    const links = within(screen.getByRole('navigation')).getAllByRole('link');

    expect(links).toHaveLength(17);
    for (const link of links) {
      const anchor = link.getAttribute('href') ?? '';
      expect(container.querySelector(anchor)).toBeInTheDocument();
    }
  });

  it('CP-WEB-LEG-013 pide no indexar la página', async () => {
    const metadata = await generateMetadata();

    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
