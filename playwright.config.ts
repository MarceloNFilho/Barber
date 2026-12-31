import { defineConfig } from "@playwright/test"
import { TEST_AUTH_SECRET } from "./tests/support/auth-secret"
import { getTestDatabaseUrl } from "./tests/support/database-url"

const PORT = 3100
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/support/e2e-setup.ts",
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    channel: process.env.CI ? undefined : "chrome",
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        timezoneId: "America/Manaus",
      },
    },
  ],
  webServer: {
    command: `rm -rf .next/cache/fetch-cache && npx next start -p ${PORT}`,
    url: `${baseURL}/api/auth/ok`,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: getTestDatabaseUrl("e2e"),
      BETTER_AUTH_SECRET: TEST_AUTH_SECRET,
      GOOGLE_CLIENT_ID: "test",
      GOOGLE_CLIENT_SECRET: "test",
    },
  },
})
