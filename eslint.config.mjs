import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "_wt/**",
    "references/**",
    // Evidence of the browser checks, written on this machine
    ".verify-runs/**",
    "docs/**",
    "playwright-report/**",
    "test-results/**",
    "coverage/**",
    "drizzle/**",
  ]),
  // The gate runs in Git hooks as plain CommonJS
  { files: ["tools/**/*.cjs"], rules: { "@typescript-eslint/no-require-imports": "off" } },
]);

export default eslintConfig;
