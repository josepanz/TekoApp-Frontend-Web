/**
 * Suite: página `/privacidad` (documento vigente, sin documento y error).
 * Casos: CP-WEB-LEG-007..009 (ver test/qa/casos/CP-LEG.md)
 * Tipo: unitaria   Prioridad: P1
 * Precondiciones: lectura del documento mockeada; textos reales de `messages/es.json`.
 */
import { render, screen } from '@testing-library/react';
import { createFormatter, createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import { getPrivacyPolicy } from '@/core/legal/privacy-policy';
import messages from '../../../messages/es.json';
import PrivacyPage from './page';

vi.mock('next-intl/server', () => ({
  getTranslations: async () =>
    createTranslator({ locale: 'es', messages, namespace: 'privacy' }),
  getFormatter: async () => createFormatter({ locale: 'es' }),
}));
vi.mock('@/core/legal/privacy-policy', () => ({ getPrivacyPolicy: vi.fn() }));
vi.mock('@/components/layout/language-switcher', () => ({
  LanguageSwitcher: () => null,
}));

describe('PrivacyPage', () => {
  it('CP-WEB-LEG-007 muestra versión, fecha y enlace al documento', async () => {
    vi.mocked(getPrivacyPolicy).mockResolvedValue({
      status: 'found',
      version: '2.0',
      contentUrl: 'https://example.com/privacidad.pdf',
      publishedAt: '2026-01-15T00:00:00.000Z',
    });

    render(await PrivacyPage());

    expect(screen.getByText('2.0')).toBeInTheDocument();
    expect(screen.getByText('15 de enero de 2026')).toBeInTheDocument();
    const link = screen.getByRole('link', {
      name: 'Leer la política completa',
    });
    expect(link).toHaveAttribute('href', 'https://example.com/privacidad.pdf');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it.each([
    ['CP-WEB-LEG-008', 'missing', 'status'],
    ['CP-WEB-LEG-009', 'error', 'alert'],
  ] as const)('%s estado %s sin enlace', async (_id, status, role) => {
    vi.mocked(getPrivacyPolicy).mockResolvedValue({ status });

    render(await PrivacyPage());

    expect(screen.getByRole(role)).toHaveTextContent(
      messages.privacy[status].title,
    );
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
