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
    // Worker minificado de pdf.js servido como asset estático:
    "public/pdf.worker.min.mjs",
    // Wrapper de compat con polyfills para iOS/Safari < 17.4 (ADR-038):
    "public/pdf.worker.compat.mjs",
  ]),
]);

export default eslintConfig;
