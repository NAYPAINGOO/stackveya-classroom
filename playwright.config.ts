import { defineConfig, devices } from "@playwright/test";

/**
 * E2E_PROD=1  → tests the production build (`npm run build` first, then `next start`). Use this for release sign-off.
 * otherwise  → tests the dev server (faster while developing).
 * E2E_BROWSERS=all → also runs Firefox and WebKit (Safari engine). Classroom (Supabase) specs run in Chromium only.
 */
const prod = !!process.env.E2E_PROD;
const allBrowsers = process.env.E2E_BROWSERS === "all";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://127.0.0.1:3000", trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
          ? { launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } }
          : {}),
      },
    },
    ...(allBrowsers ? [
      { name: "firefox", use: { ...devices["Desktop Firefox"] }, testIgnore: /classroom\.spec/ },
      { name: "webkit", use: { ...devices["Desktop Safari"] }, testIgnore: /classroom\.spec/ },
      { name: "mobile-webkit", use: { ...devices["iPhone 13"] }, testMatch: /responsive\.spec/ },
    ] : []),
  ],
  webServer: {
    command: prod ? "npm run start -- --hostname 127.0.0.1 --port 3000" : "npm run dev -- --hostname 127.0.0.1",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
