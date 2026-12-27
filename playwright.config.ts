import { defineConfig } from "@playwright/test"

// Browser tests of the built site's measured layout rules (e2e/). They run on the system Chrome (channel "chrome"),
// so no browser is downloaded; build first (`pnpm run build`), the config starts the built site itself.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: "http://127.0.0.1:4400",
    channel: "chrome",
    reducedMotion: "reduce",
    // no scrollbars, so widths measure the same on every machine; no keychain prompt on a Mac
    launchOptions: { args: ["--hide-scrollbars", "--use-mock-keychain", "--password-store=basic"] },
  },
  projects: [
    { name: "light", use: { colorScheme: "light" } },
    { name: "dark", use: { colorScheme: "dark" } },
  ],
  webServer: {
    command: "pnpm exec next start -p 4400",
    url: "http://127.0.0.1:4400",
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
