import 'server-only';
import { isIP } from 'node:net';
import { env } from '@/core/config/env';

/**
 * Headers con los que el BFF le informa al backend la IP del navegador, firmados con
 * `BFF_FORWARD_SECRET`. Se arman siempre desde cero: un `X-Teko-*` recibido del navegador nunca
 * se copia.
 *
 * La IP sale de `x-forwarded-for` (primer valor) o `x-real-ip`: Vercel los fija y pisa lo que
 * mande el cliente. En otro hosting, el proxy de entrada tiene que hacer lo mismo.
 *
 * Sin secreto configurado o sin una IP válida no se envía nada.
 */
export function clientIpHeaders(incoming: Headers): Record<string, string> {
  const secret = env.BFF_FORWARD_SECRET;
  if (!secret) return {};

  const ip = [
    incoming.get('x-forwarded-for')?.split(',')[0],
    incoming.get('x-real-ip'),
  ]
    .map((value) => value?.trim() ?? '')
    .find((value) => isIP(value) !== 0);
  if (!ip) return {};

  return { 'X-Teko-Client-Ip': ip, 'X-Teko-Bff-Key': secret };
}
