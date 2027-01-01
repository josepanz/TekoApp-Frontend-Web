// Next llama a `register()` una vez al arrancar cada instancia del servidor.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  const { logger } = await import('@/core/logging/logger');
  const { gatewayOriginWarnings } =
    await import('@/lib/payment-gateway-origins');
  const { captchaFrameOriginWarnings, captchaProviderOriginWarnings } =
    await import('@/lib/captcha-frame-origin');
  const warnings = [
    ...gatewayOriginWarnings(
      process.env.PAYMENT_GATEWAY_ORIGINS,
      process.env.NODE_ENV === 'production',
    ),
    ...captchaFrameOriginWarnings(process.env.CAPTCHA_FRAME_ORIGIN),
    ...captchaProviderOriginWarnings(process.env.CAPTCHA_PROVIDER_ORIGINS),
  ];
  for (const warning of warnings) logger.warn(warning);
}
