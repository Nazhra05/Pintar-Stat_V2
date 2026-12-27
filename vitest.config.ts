import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // Some tests go through every possible answer; on a busy computer that passes the default of 5 s
    testTimeout: 15_000,
    exclude: ["node_modules", "_wt", "e2e", ".next"],
  },
});
