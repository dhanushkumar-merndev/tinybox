import { defineConfig } from "@playwright/test";

const baseURL = process.env.TEST_BASE_URL ?? "http://localhost:3000";
export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL, launchOptions: { args: ["--enable-unsafe-swiftshader"] }, trace: "retain-on-failure" },
  webServer: process.env.TEST_BASE_URL ? undefined : {
    command: "pnpm dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 90_000,
  },
});
