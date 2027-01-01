// Orígenes de la pasarela de pago (`PAYMENT_GATEWAY_ORIGINS`, separados por comas) que la CSP
// permite en `frame-src` y `form-action`. Se respeta el esquema tal como viene configurado.

// Sin comodines ni caracteres que puedan alterar la política: nombre de host o IP literal.
const HOSTNAME = /^(?:[a-z0-9_-]+(?:\.[a-z0-9_-]+)*\.?|\[[0-9a-f:.]+\])$/;

function toOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return HOSTNAME.test(url.hostname) ? url.origin : null;
  } catch {
    return null;
  }
}

export function parseGatewayOrigins(raw: string | undefined): {
  origins: string[];
  invalid: string[];
} {
  const origins = new Set<string>();
  const invalid: string[] = [];
  for (const value of (raw ?? '').split(',').map((entry) => entry.trim())) {
    if (!value) continue;
    const origin = toOrigin(value);
    if (origin) origins.add(origin);
    else invalid.push(value);
  }
  return { origins: [...origins], invalid };
}

/** Avisos que conviene mostrar al arrancar el servidor. */
export function gatewayOriginWarnings(
  raw: string | undefined,
  isProduction: boolean,
): string[] {
  const { origins, invalid } = parseGatewayOrigins(raw);
  const warnings = invalid.map(
    (value) =>
      `PAYMENT_GATEWAY_ORIGINS: se ignora la entrada inválida ${value}`,
  );
  if (!isProduction) return warnings;

  if (origins.length === 0) {
    warnings.push(
      'PAYMENT_GATEWAY_ORIGINS sin orígenes válidos: la CSP bloquea el checkout de una pasarela externa',
    );
  }
  for (const origin of origins.filter((o) => o.startsWith('http:'))) {
    warnings.push(
      `PAYMENT_GATEWAY_ORIGINS: ${origin} usa http; en un sitio https el navegador lo bloquea por contenido mixto`,
    );
  }
  return warnings;
}
