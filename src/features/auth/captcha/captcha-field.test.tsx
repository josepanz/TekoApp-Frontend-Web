/**
 * Suite: props que la Web le pasa al widget del captcha y vida del token ante cambios de tema/idioma.
 * Casos: CP-WEB-CAP-055..058, 063 (ver test/qa/casos/CP-CAP.md)
 * Tipo: unitaria (componente)   Prioridad: P1
 * Precondiciones: widget de guardian reemplazado por `@/test/fake-captcha`; `next-themes` simulado.
 * Trazabilidad: AUTH-1, widget 1.16 (modo host, color y radio de marca)
 */
import { act, render as rtlRender } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { useLayoutEffect } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BRAND_PRIMARY_HEX,
  BRAND_RADIUS_PX,
} from '@/design-system/tokens/brand';
import { ENFORCE_CAPTCHA } from '@/test/captcha-config';
import { fakeCaptcha } from '@/test/fake-captcha';
import en from '../../../../messages/en.json';
import es from '../../../../messages/es.json';
import { CaptchaProvider } from './captcha-context';
import { CaptchaField } from './captcha-field';
import { useCaptcha, type CaptchaController } from './use-captcha';

vi.mock(
  '@josepanz/guardian-captcha-widget/react',
  () => import('@/test/fake-captcha'),
);

const theme = vi.hoisted(() => ({
  resolved: undefined as string | undefined,
}));
vi.mock('next-themes', () => ({
  useTheme: () => ({ resolvedTheme: theme.resolved }),
}));

const holder: { current?: CaptchaController } = {};

function Harness() {
  const controller = useCaptcha('login');
  useLayoutEffect(() => {
    holder.current = controller;
  }, [controller]);
  return <CaptchaField captcha={controller} />;
}

function tree(locale: 'es' | 'en') {
  return (
    <NextIntlClientProvider
      locale={locale}
      messages={locale === 'es' ? es : en}
    >
      <CaptchaProvider config={ENFORCE_CAPTCHA}>
        <Harness />
      </CaptchaProvider>
    </NextIntlClientProvider>
  );
}

describe('CaptchaField', () => {
  beforeEach(() => {
    theme.resolved = 'light';
    fakeCaptcha.issuesTokens = true;
    fakeCaptcha.mounts = 0;
    fakeCaptcha.props = undefined;
  });

  it('CP-WEB-CAP-055 pide el proveedor a lo ancho del formulario', () => {
    // Arrange & Act
    rtlRender(tree('es'));

    // Assert
    expect(fakeCaptcha.props).toMatchObject({
      size: 'flexible',
      providerSize: 'flexible',
      locale: 'es',
    });
  });

  it('CP-WEB-CAP-063 le pasa al widget el color y el radio de la marca', () => {
    // Arrange & Act
    rtlRender(tree('es'));

    // Assert
    expect(fakeCaptcha.props).toMatchObject({
      primary: BRAND_PRIMARY_HEX,
      radius: BRAND_RADIUS_PX,
    });
  });

  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
    [undefined, 'auto'],
  ])(
    'CP-WEB-CAP-056 tema resuelto de la app %s: el widget recibe %s',
    (resolved, expected) => {
      // Arrange
      theme.resolved = resolved;

      // Act
      rtlRender(tree('es'));

      // Assert
      expect(fakeCaptcha.props?.theme).toBe(expected);
    },
  );

  it('CP-WEB-CAP-057 cambiar el tema actualiza la prop sin remontar ni perder el token', () => {
    // Arrange
    const view = rtlRender(tree('es'));

    // Act
    theme.resolved = 'dark';
    view.rerender(tree('es'));

    // Assert
    expect(fakeCaptcha.props?.theme).toBe('dark');
    expect(fakeCaptcha.mounts).toBe(1);
    expect(holder.current?.takeToken()).toBe('fake-captcha-login-1');
  });

  it('CP-WEB-CAP-057 si el widget avisa vencimiento, el token se descarta', () => {
    // Arrange
    rtlRender(tree('es'));

    // Act
    act(() => fakeCaptcha.props?.onExpired?.());

    // Assert
    expect(holder.current?.takeToken()).toBeUndefined();
  });

  it('CP-WEB-CAP-058 cambiar el idioma llega al widget y descarta el token anterior', () => {
    // Arrange
    const view = rtlRender(tree('es'));

    // Act
    view.rerender(tree('en'));

    // Assert
    expect(fakeCaptcha.props?.locale).toBe('en');
    expect(holder.current?.takeToken()).toBeUndefined();
  });
});
