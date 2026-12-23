import { defineConfig } from "@playwright/test";

/** The admin of the E2E server; the real one is in .env. */
export const ADMIN_EMAIL = "admin-e2e@pintar-stat.local";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: {
    timeout: 25_000,
  },
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3100",
    channel: "msedge",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop-edge",
      use: {
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "mobile-edge",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: "npm run dev -- --port 3100 --hostname 127.0.0.1",
    env: { ADMIN_EMAIL },
    url: "http://127.0.0.1:3100",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
