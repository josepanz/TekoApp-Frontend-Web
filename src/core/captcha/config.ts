import 'server-only';
import { z } from 'zod';
import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { fetchAsClient } from '@/core/api-client/client-token';
import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';
import { parseCaptchaFrameOrigin } from '@/lib/captcha-frame-origin';
import { CAPTCHA_OFF, type CaptchaConfig } from './types';

// Configuración pública del captcha (`GET /v1/auth/captcha-config`), leída en el servidor solo para las
// pantallas de autenticación y del modo cliente (`proxy.ts` no la consulta). Se cachea en memoria unos segundos.

const DEFAULT_TTL_MS = 30_000;
// Un fallo se reintenta antes que un éxito.
const ERROR_TTL_MS = 5_000;
const TIMEOUT_MS = 2_000;

const action = (fallback: string) =>
  z
    .string()
    .regex(/^[a-z][a-z0-9_-]{0,31}$/)
    .catch(fallback);

const modeSchema = z.enum(['off', 'shadow', 'enforce']);
// Un backend sin `actionModes` no exige captcha en las acciones con sesión.
const NO_ACTION_MODES = { payment: 'off', service_create: 'off' } as const;
const DEFAULT_ACTIONS = {
  login: 'login',
  register: 'register',
  reset: 'reset',
  email: 'email',
  payment: 'payment',
  service_create: 'service_create',
};

const configSchema = z.object({
  mode: modeSchema,
  actionModes: z
    .object({
      payment: modeSchema.catch('off'),
      service_create: modeSchema.catch('off'),
    })
    .catch(NO_ACTION_MODES),
  siteKey: z.string().min(1).max(128).nullish(),
  issuer: z.string().nullish(),
  actions: z
    .object({
      login: action('login'),
      register: action('register'),
      reset: action('reset'),
      email: action('email'),
      payment: action('payment'),
      service_create: action('service_create'),
    })
    .catch(DEFAULT_ACTIONS),
});

/** Origen del `issuer`; puede traer ruta. */
function originOf(issuer: string | null | undefined): string | null {
  try {
    return issuer ? new URL(issuer).origin : null;
  } catch {
    return null;
  }
}

export function parseCaptchaConfig(body: unknown): CaptchaConfig {
  const data =
    typeof body === 'object' && body !== null && 'data' in body
      ? (body as { data: unknown }).data
      : body;
  const parsed = configSchema.safeParse(data);
  if (!parsed.success) throw new Error('captcha-config con formato inválido');
  const { mode, actionModes, siteKey, actions } = parsed.data;
  const modes = [mode, ...Object.values(actionModes)];
  if (modes.every((value) => value === 'off')) return CAPTCHA_OFF;
  const issuer = originOf(parsed.data.issuer);
  if (!siteKey || !issuer) {
    logger.warn('Captcha activo sin siteKey o issuer utilizable', { mode });
    return CAPTCHA_OFF;
  }
  // La CSP solo abre `CAPTCHA_FRAME_ORIGIN`: con otro origen el iframe quedaría bloqueado.
  const allowed = parseCaptchaFrameOrigin(process.env.CAPTCHA_FRAME_ORIGIN);
  if (issuer !== allowed) {
    logger.warn(
      'El issuer del captcha no coincide con CAPTCHA_FRAME_ORIGIN: no se muestra el widget',
      { mode, issuer, frameOrigin: allowed },
    );
    return CAPTCHA_OFF;
  }
  return { mode, actionModes, siteKey, issuer, actions };
}

let cached: { value: CaptchaConfig; expiresAt: number } | undefined;
let pending: Promise<CaptchaConfig> | undefined;

function ttlMs(): number {
  const raw = process.env.CAPTCHA_CONFIG_TTL_MS;
  const value = raw ? Number(raw) : NaN;
  return Number.isFinite(value) && value >= 0 ? value : DEFAULT_TTL_MS;
}

async function load(): Promise<CaptchaConfig> {
  try {
    const response = await fetchAsClient(
      `${env.BACKEND_API_URL}/${resolveBackendPath('auth/captcha-config')}`,
      {
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!response.ok) {
      throw new Error(`captcha-config respondió ${response.status}`);
    }
    const value = parseCaptchaConfig(await response.json());
    cached = { value, expiresAt: Date.now() + ttlMs() };
    return value;
  } catch (error) {
    // La UI nunca bloquea: el backend es quien exige el token. Se conserva el último valor bueno.
    logger.warn('No se pudo leer la configuración del captcha', { err: error });
    const value = cached?.value ?? CAPTCHA_OFF;
    cached = {
      value,
      expiresAt: Date.now() + Math.min(ttlMs(), ERROR_TTL_MS),
    };
    return value;
  }
}

export function getCaptchaConfig(): Promise<CaptchaConfig> {
  if (cached && Date.now() < cached.expiresAt) {
    return Promise.resolve(cached.value);
  }
  pending ??= load().finally(() => {
    pending = undefined;
  });
  return pending;
}

/** Solo para tests. */
export function resetCaptchaConfigCache(): void {
  cached = undefined;
  pending = undefined;
}
