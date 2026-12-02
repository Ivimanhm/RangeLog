import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "../../tests/frontend",
  testMatch: "**/*.spec.ts",
  outputDir: "../../tests/build/frontend/playwright",
  tsconfig: "../../tests/frontend/tsconfig.json",
  use: {
    channel: "msedge",
    baseURL: "http://127.0.0.1:1420",
    viewport: { width: 393, height: 852 },
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:1420",
    reuseExistingServer: true,
  },
  reporter: "list",
});
