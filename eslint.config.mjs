import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/core/api-client/types.generated.ts",
    // Salida estática del build de Storybook (bundles minificados) — no es código fuente.
    "storybook-static/**",
    // Artefactos de corridas QA (reportes HTML de Playwright, cobertura, logs): salida generada.
    "test/qa/informes/artefactos/**",
    // Herramienta de render del PDF del ecosistema (incluye mermaid minificado vendorizado).
    "openspec/ecosystem/tools/**",
  ]),
]);

export default eslintConfig;
