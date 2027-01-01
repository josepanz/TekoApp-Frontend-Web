import { defineConfig, devices } from '@playwright/test';

// Regresión visual (`pnpm test:visual`). Config aparte (no un proyecto de `playwright.config.ts`)
// para no tocar el CI: levanta su PROPIO fake-backend (FAKE_SEED=visual, datos fijos) y su propio
// build standalone en puertos distintos a los del e2e normal. Baselines: Windows/Chromium.
const FAKE_BACKEND_PORT = Number(process.env.VISUAL_FAKE_BACKEND_PORT ?? 4100);
const NEXT_PORT = 3101;
const FAKE_BACKEND_URL = `http://127.0.0.1:${FAKE_BACKEND_PORT}/tekoapp-backend/api`;
const TEST_JWT_PUBLIC_KEY =
  '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAr8lAmtIh+gl5mmcc48urP3oUIXVbft5roDcBuFF6wi5vkKOmQ5uZQxIj10WmSa/nZ2KMX/QFxDMWrfChJWaIZr8gFJ5fe5zVn4ww2YrnBJip11ln9AwBeqIOHLDGwlON1owU5JwXq4hg/m9Qvw2xOEz57OFmZxVRW/PfZXOzfO2J4gA7A6a43AqVmYfB8q3RMc2nKWycecKBGrqh+8ERiyVPRHomLmfjIgs3OAKeyVFhhVng4DCSxTpU05kcZ5INtxnHssxZnrT2xCRwWUg0g5OQ3+sc1XtTkgr2z/BVycSv1+N9y0Kuq/xhRiI8Fa7+19vkvWSu1ZzynhXKchhIeQIDAQAB\n-----END PUBLIC KEY-----';

export default defineConfig({
  testDir: './e2e/visual',
  // Sin el sufijo de plataforma: las baselines son de Windows/Chromium (ver test/qa/README.md).
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${NEXT_PORT}`,
    locale: 'es-PY',
    timezoneId: 'America/Asuncion',
    colorScheme: 'light',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'visual',
      testMatch: /.*\.visual\.ts/,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'e2e/visual/.auth/state.json',
      },
    },
  ],
  webServer: [
    {
      command: 'node e2e/fake-backend/server.mjs',
      port: FAKE_BACKEND_PORT,
      // Siempre fresco: el seed y el estado en memoria tienen que partir del mismo punto.
      reuseExistingServer: false,
      env: {
        FAKE_BACKEND_PORT: String(FAKE_BACKEND_PORT),
        FAKE_SEED: 'visual',
      },
    },
    {
      command: `pnpm build && node .next/standalone/server.js`,
      url: `http://127.0.0.1:${NEXT_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
      stdout: 'pipe',
      stderr: 'pipe',
      env: {
        PORT: String(NEXT_PORT),
        BACKEND_API_URL: FAKE_BACKEND_URL,
        // Los specs cambian el modo del captcha en caliente: sin caché.
        CAPTCHA_CONFIG_TTL_MS: '0',
        // Origen del captcha simulado (distinto del backend, que usa 127.0.0.1).
        CAPTCHA_FRAME_ORIGIN: `http://localhost:${FAKE_BACKEND_PORT}`,
        // Emisor de tokens de cliente simulado por el propio fake-backend.
        GUARDIAN_ISSUER: `http://127.0.0.1:${FAKE_BACKEND_PORT}/guardian`,
        GUARDIAN_CLIENT_ID: 'e2e-test-client',
        GUARDIAN_CLIENT_SECRET: 'e2e-test-secret',
        BACKEND_JWT_PUBLIC_KEY: TEST_JWT_PUBLIC_KEY,
        BACKEND_SOCKET_URL: `http://127.0.0.1:${FAKE_BACKEND_PORT}`,
      },
    },
  ],
});
