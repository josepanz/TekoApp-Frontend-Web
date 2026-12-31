import 'server-only';
import { z } from 'zod';
import { resolveBackendPath } from '@/core/api-client/backend-paths';
import { fetchAsClient } from '@/core/api-client/client-token';
import { env } from '@/core/config/env';
import { logger } from '@/core/logging/logger';

// Política de privacidad vigente (`GET /v1/legal/documents/current`), leída en el servidor sin sesión
// de usuario. Se cachea en memoria: la página se renderiza por request (el idioma sale de cookies).

const FOUND_TTL_MS = 3_600_000;
// Sin documento o con fallo se vuelve a preguntar pronto.
const MISSING_TTL_MS = 60_000;
const ERROR_TTL_MS = 5_000;
const TIMEOUT_MS = 5_000;

export type PrivacyPolicy =
  | {
      status: 'found';
      version: string;
      contentUrl: string;
      publishedAt: string;
    }
  | { status: 'missing' }
  | { status: 'error' };

const documentSchema = z.object({
  version: z.string().min(1),
  // Solo enlaces web: el valor lo carga staff y termina en un `href`.
  contentUrl: z
    .string()
    .url()
    .regex(/^https?:\/\//i),
  publishedAt: z.string().datetime(),
});

let cached: { value: PrivacyPolicy; expiresAt: number } | undefined;

function remember(value: PrivacyPolicy, ttlMs: number): PrivacyPolicy {
  cached = { value, expiresAt: Date.now() + ttlMs };
  return value;
}

export async function getPrivacyPolicy(): Promise<PrivacyPolicy> {
  if (cached && Date.now() < cached.expiresAt) return cached.value;
  try {
    const response = await fetchAsClient(
      `${env.BACKEND_API_URL}/${resolveBackendPath('legal/documents/current')}?type=PRIVACY_POLICY&country=PY`,
      { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    if (response.status === 404) {
      return remember({ status: 'missing' }, MISSING_TTL_MS);
    }
    if (!response.ok) {
      throw new Error(`legal/documents/current respondió ${response.status}`);
    }
    const body: unknown = await response.json();
    const data =
      typeof body === 'object' && body !== null && 'data' in body
        ? (body as { data: unknown }).data
        : body;
    return remember(
      { status: 'found', ...documentSchema.parse(data) },
      FOUND_TTL_MS,
    );
  } catch (error) {
    logger.warn('No se pudo leer la política de privacidad', { err: error });
    // Ante un fallo se conserva el último documento bueno.
    return remember(
      cached?.value.status === 'found' ? cached.value : { status: 'error' },
      ERROR_TTL_MS,
    );
  }
}

/** Solo para tests. */
export function resetPrivacyPolicyCache(): void {
  cached = undefined;
}
